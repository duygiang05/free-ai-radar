#!/usr/bin/env python3
"""Diff previous vs current free LLM models, update is_new flags, record changelog, and notify Telegram."""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
GENERATED_DIR = ROOT_DIR / "data" / "generated"
LLM_MODELS_PATH = GENERATED_DIR / "llm_models.json"
PREVIOUS_SNAPSHOT_PATH = GENERATED_DIR / ".previous_llm_models.json"
CHANGELOG_PATH = GENERATED_DIR / "changelog.json"

MAX_CHANGELOG_EVENTS = 50
NEW_MODEL_WINDOW_DAYS = 7


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def load_json_safe(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        with path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError) as exc:
        print(f"[WARN] Failed reading {path}: {exc}", file=sys.stderr)
        return default


def is_within_new_window(first_seen: str | None, today: datetime) -> bool:
    if not first_seen:
        return False
    try:
        seen_date = datetime.strptime(first_seen[:10], "%Y-%m-%d").replace(tzinfo=timezone.utc)
        return (today - seen_date) <= timedelta(days=NEW_MODEL_WINDOW_DAYS)
    except ValueError:
        return False


def compact_model_ref(model: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": model.get("id", ""),
        "name": model.get("name", ""),
        "provider": model.get("provider", ""),
        "model_id": model.get("model_id", ""),
        "context_length": model.get("context_length", 0),
        "docs_url": model.get("docs_url", ""),
    }


def escape_markdown(text: str) -> str:
    for ch in ("_", "*", "`", "["):
        text = text.replace(ch, f"\\{ch}")
    return text


def send_telegram_notification(added: list[dict[str, Any]], removed: list[dict[str, Any]], total: int) -> None:
    token = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
    chat_id = os.environ.get("TELEGRAM_CHAT_ID", "").strip()

    if not token or not chat_id:
        print("[INFO] TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not configured — skipping Telegram notification.")
        return

    if not added:
        print("[INFO] No new free models added — skipping Telegram notification.")
        return

    lines = [
        "🚀 *Free AI & Cloud Radar — New Free Models Detected!*",
        f"Total active free models: *{total}*",
        "",
        f"✨ *Newly added ({len(added)}):*",
    ]
    for m in added[:12]:
        ctx_k = int(m.get("context_length") or 0) // 1000
        ctx_label = f"{ctx_k}K ctx" if ctx_k > 0 else "N/A"
        lines.append(
            f"• *{escape_markdown(str(m.get('name')))}* ({escape_markdown(str(m.get('provider')))}) — `{ctx_label}`"
        )
    if len(added) > 12:
        lines.append(f"_...and {len(added) - 12} more new models_")

    if removed:
        lines.append("")
        lines.append(f"🗑️ *Removed / Paid ({len(removed)}):* " + ", ".join(escape_markdown(str(m.get("name"))) for m in removed[:5]))

    lines.extend(["", "#FreeAI #FreeLLM #CloudRadar"])
    message = "\n".join(lines)

    url = f"https://api.telegram.org/bot{token}/sendMessage"
    body = urllib.parse.urlencode(
        {
            "chat_id": chat_id,
            "text": message,
            "parse_mode": "Markdown",
            "disable_web_page_preview": "true",
        }
    ).encode("utf-8")

    req = urllib.request.Request(url, data=body, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            if 200 <= resp.getcode() < 300:
                print("[OK] Sent Telegram notification successfully.")
            else:
                print(f"[WARN] Telegram API returned HTTP {resp.getcode()}", file=sys.stderr)
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        print(f"[WARN] Telegram notification failed (non-fatal): {exc}", file=sys.stderr)


def main() -> int:
    if not LLM_MODELS_PATH.exists():
        print(f"[ERROR] {LLM_MODELS_PATH} not found. Run scripts/fetch_llm.py first.", file=sys.stderr)
        return 1

    now = utc_now()
    now_iso = now.strftime("%Y-%m-%dT%H:%M:%SZ")
    today_str = now.strftime("%Y-%m-%d")

    current_data = load_json_safe(LLM_MODELS_PATH, {})
    current_models: list[dict[str, Any]] = current_data.get("models", [])
    current_by_id = {m["id"]: m for m in current_models if isinstance(m, dict) and m.get("id")}

    previous_data = load_json_safe(PREVIOUS_SNAPSHOT_PATH, None)
    has_previous = isinstance(previous_data, dict) and isinstance(previous_data.get("models"), list)
    previous_by_id: dict[str, dict[str, Any]] = {}
    if has_previous:
        previous_by_id = {m["id"]: m for m in previous_data["models"] if isinstance(m, dict) and m.get("id")}

    added_ids = sorted(set(current_by_id) - set(previous_by_id)) if has_previous else []
    removed_ids = sorted(set(previous_by_id) - set(current_by_id)) if has_previous else []

    added_models = [compact_model_ref(current_by_id[mid]) for mid in added_ids]
    removed_models = [compact_model_ref(previous_by_id[mid]) for mid in removed_ids]

    # Update is_new flag based on 7-day window from first_seen
    for model in current_models:
        if model.get("id") in added_ids:
            model["first_seen"] = today_str
        model["is_new"] = is_within_new_window(model.get("first_seen"), now)

    # Re-sort so NEW models surface nicely while preserving provider/context order
    current_models.sort(
        key=lambda m: (
            0 if m.get("is_new") else 1,
            0 if m.get("provider") != "OpenRouter" else 1,
            -(int(m.get("context_length") or 0)),
            str(m.get("name") or "").lower(),
        )
    )

    current_data["models"] = current_models
    current_data["total_free_models"] = len(current_models)
    with LLM_MODELS_PATH.open("w", encoding="utf-8") as f:
        json.dump(current_data, f, ensure_ascii=False, indent=2)

    # Load and update changelog.json
    changelog_data = load_json_safe(CHANGELOG_PATH, {"updated_at": now_iso, "events": []})
    events: list[dict[str, Any]] = changelog_data.get("events", []) if isinstance(changelog_data, dict) else []

    if has_previous and (added_models or removed_models):
        events.insert(
            0,
            {
                "id": f"sync-{now.strftime('%Y%m%d%H%M%S')}",
                "timestamp": now_iso,
                "date": today_str,
                "event_type": "daily_diff",
                "summary": f"Added {len(added_models)} new model(s), removed {len(removed_models)} model(s)",
                "total_models": len(current_models),
                "added": added_models,
                "removed": removed_models,
            },
        )
        print(f"[INFO] Diff detected: +{len(added_models)} added, -{len(removed_models)} removed.")
    elif not events:
        # First-time baseline event so Live Changelog has a real initial snapshot
        initial_highlights = [compact_model_ref(m) for m in current_models[:10]]
        events.insert(
            0,
            {
                "id": f"init-{now.strftime('%Y%m%d%H%M%S')}",
                "timestamp": now_iso,
                "date": today_str,
                "event_type": "initial_sync",
                "summary": f"Initialized radar with {len(current_models)} active Free LLM APIs",
                "total_models": len(current_models),
                "added": initial_highlights,
                "removed": [],
            },
        )
        print(f"[INFO] Created initial baseline changelog entry ({len(current_models)} models).")
    else:
        print("[INFO] No model additions or removals since previous snapshot.")

    events = events[:MAX_CHANGELOG_EVENTS]
    with CHANGELOG_PATH.open("w", encoding="utf-8") as f:
        json.dump({"updated_at": now_iso, "events": events}, f, ensure_ascii=False, indent=2)

    send_telegram_notification(added_models, removed_models, len(current_models))

    # Remove temporary snapshot file
    if PREVIOUS_SNAPSHOT_PATH.exists():
        try:
            PREVIOUS_SNAPSHOT_PATH.unlink()
        except OSError:
            pass

    print(f"[OK] Updated is_new flags and saved {len(events)} changelog event(s) -> {CHANGELOG_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
