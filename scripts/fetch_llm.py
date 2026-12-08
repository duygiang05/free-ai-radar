#!/usr/bin/env python3
"""Fetch free LLM models from OpenRouter API and merge with curated manual providers."""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
GENERATED_DIR = DATA_DIR / "generated"
MANUAL_PATH = DATA_DIR / "manual_llm_providers.json"
OUTPUT_PATH = GENERATED_DIR / "llm_models.json"
PREVIOUS_SNAPSHOT_PATH = GENERATED_DIR / ".previous_llm_models.json"

OPENROUTER_MODELS_URL = "https://openrouter.ai/api/v1/models"
REQUEST_TIMEOUT_SECONDS = 15
USER_AGENT = "FreeAICloudRadar/1.0 (+https://github.com/duygiang05/free-ai-radar)"


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def utc_today_str() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


def is_zero_price(value: Any) -> bool:
    if value is None:
        return False
    try:
        return float(str(value).strip()) == 0.0
    except (ValueError, TypeError):
        return False


def load_json_safe(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        with path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError) as exc:
        print(f"[WARN] Could not parse {path}: {exc}", file=sys.stderr)
        return default


def infer_tags(
    model_id: str,
    name: str,
    context_length: int,
    supports_vision: bool,
    supports_tools: bool,
) -> list[str]:
    lowered = f"{model_id} {name}".lower()
    tags: list[str] = []

    if any(k in lowered for k in ("coder", "code", "codestral", "devstral", "deepseek")):
        tags.append("coding")
    if any(k in lowered for k in ("r1", "qwq", "thinking", "reason", "o1", "o3")):
        tags.append("reasoning")
    if supports_vision or any(k in lowered for k in ("vision", "vl", "pixtral", "multimodal")):
        tags.append("vision")
    if context_length >= 128000:
        tags.append("high-context")
    if any(k in lowered for k in ("flash", "mini", "instant", "lite", "small", "nano", "8b", "3b")):
        tags.append("fast")
    if supports_tools:
        tags.append("tools")
    if not tags or ("coding" not in tags and "vision" not in tags):
        tags.append("general")

    # Preserve order while deduplicating
    seen: set[str] = set()
    unique_tags: list[str] = []
    for tag in tags:
        if tag not in seen:
            seen.add(tag)
            unique_tags.append(tag)
    return unique_tags


def fetch_openrouter_models(previous_first_seen: dict[str, str], today: str) -> list[dict[str, Any]] | None:
    req = urllib.request.Request(
        OPENROUTER_MODELS_URL,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
        },
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SECONDS) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
        print(f"[WARN] OpenRouter API request failed: {exc}", file=sys.stderr)
        return None

    raw_models = payload.get("data", [])
    if not isinstance(raw_models, list):
        print("[WARN] Unexpected OpenRouter payload structure.", file=sys.stderr)
        return None

    normalized: list[dict[str, Any]] = []
    for item in raw_models:
        if not isinstance(item, dict):
            continue
        pricing = item.get("pricing") or {}
        if not (is_zero_price(pricing.get("prompt")) and is_zero_price(pricing.get("completion"))):
            continue

        model_id = str(item.get("id") or "").strip()
        if not model_id:
            continue

        full_id = f"openrouter:{model_id}"
        raw_name = str(item.get("name") or model_id).strip()
        # Clean redundant "(free)" suffix from display name
        clean_name = raw_name.replace(" (free)", "").replace("(free)", "").strip() or raw_name

        context_length = int(item.get("context_length") or 0)
        supported_params = item.get("supported_parameters") or []
        supports_tools = isinstance(supported_params, list) and "tools" in supported_params

        arch = item.get("architecture") or {}
        input_modalities = arch.get("input_modalities") or []
        modality_str = str(arch.get("modality") or "").lower()
        supports_vision = (
            (isinstance(input_modalities, list) and "image" in input_modalities)
            or "image" in modality_str
        )

        first_seen = previous_first_seen.get(full_id, today)
        tags = infer_tags(model_id, clean_name, context_length, supports_vision, supports_tools)

        normalized.append(
            {
                "id": full_id,
                "provider": "OpenRouter",
                "name": clean_name,
                "model_id": model_id,
                "base_url": "https://openrouter.ai/api/v1",
                "context_length": context_length,
                "rate_limit": "20 req/min, 50 req/day",
                "openai_compatible": True,
                "supports_tools": supports_tools,
                "supports_vision": supports_vision,
                "requires_card": False,
                "tags": tags,
                "is_new": first_seen == today,
                "first_seen": first_seen,
                "docs_url": f"https://openrouter.ai/models/{model_id}",
            }
        )

    print(f"[INFO] Fetched {len(normalized)} free models from OpenRouter.")
    return normalized


def main() -> int:
    GENERATED_DIR.mkdir(parents=True, exist_ok=True)
    today = utc_today_str()

    # Load previous snapshot for fallback & diff tracking
    previous_data = load_json_safe(OUTPUT_PATH, None)
    previous_models: list[dict[str, Any]] = []
    previous_first_seen: dict[str, str] = {}

    if isinstance(previous_data, dict) and isinstance(previous_data.get("models"), list):
        previous_models = previous_data["models"]
        for m in previous_models:
            if isinstance(m, dict) and m.get("id"):
                previous_first_seen[str(m["id"])] = str(m.get("first_seen") or today)
        # Persist snapshot for diff_and_notify.py before overwriting OUTPUT_PATH
        with PREVIOUS_SNAPSHOT_PATH.open("w", encoding="utf-8") as snap:
            json.dump(previous_data, snap, ensure_ascii=False, indent=2)

    # Fetch live OpenRouter free models (with graceful fallback to cached OpenRouter entries)
    openrouter_models = fetch_openrouter_models(previous_first_seen, today)
    if openrouter_models is None:
        cached_or = [m for m in previous_models if m.get("provider") == "OpenRouter"]
        print(f"[WARN] Falling back to {len(cached_or)} cached OpenRouter models.")
        openrouter_models = cached_or

    # Load curated manual providers
    manual_models_raw = load_json_safe(MANUAL_PATH, [])
    manual_models: list[dict[str, Any]] = []
    if isinstance(manual_models_raw, list):
        for entry in manual_models_raw:
            if not isinstance(entry, dict) or not entry.get("id"):
                continue
            item = dict(entry)
            item_id = str(item["id"])
            item["first_seen"] = previous_first_seen.get(item_id, str(item.get("first_seen") or today))
            item.setdefault("openai_compatible", True)
            item.setdefault("supports_tools", False)
            item.setdefault("supports_vision", False)
            item.setdefault("requires_card", False)
            item.setdefault("tags", ["general"])
            item.setdefault("is_new", False)
            manual_models.append(item)

    # Merge and deduplicate by id (manual entries take precedence if same id)
    merged_by_id: dict[str, dict[str, Any]] = {}
    for model in openrouter_models:
        merged_by_id[model["id"]] = model
    for model in manual_models:
        merged_by_id[model["id"]] = model

    merged_models = sorted(
        merged_by_id.values(),
        key=lambda m: (
            0 if m.get("provider") != "OpenRouter" else 1,
            -(int(m.get("context_length") or 0)),
            str(m.get("name") or "").lower(),
        ),
    )

    output_payload = {
        "updated_at": utc_now_iso(),
        "total_free_models": len(merged_models),
        "models": merged_models,
    }

    with OUTPUT_PATH.open("w", encoding="utf-8") as f:
        json.dump(output_payload, f, ensure_ascii=False, indent=2)

    print(
        f"[OK] Saved {len(merged_models)} total free LLM models "
        f"({len(openrouter_models)} OpenRouter + {len(manual_models)} manual) -> {OUTPUT_PATH}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
