#!/usr/bin/env python3
"""Update auto-generated stats and Top 10 Free LLM table in README.md."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
GENERATED_DIR = DATA_DIR / "generated"
README_PATH = ROOT_DIR / "README.md"

START_MARKER = "<!-- AUTO-STATS-START -->"
END_MARKER = "<!-- AUTO-STATS-END -->"


def load_json_safe(path: Path, default: Any) -> Any:
    if not path.exists():
        return default
    try:
        with path.open("r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return default


def format_context(ctx: int) -> str:
    if ctx >= 1_000_000:
        return f"{ctx / 1_000_000:.1f}M"
    if ctx >= 1_000:
        return f"{ctx // 1_000}K"
    return str(ctx) if ctx > 0 else "N/A"


def build_auto_section() -> str:
    llm_data = load_json_safe(GENERATED_DIR / "llm_models.json", {})
    cloud_services = load_json_safe(DATA_DIR / "cloud_services.json", [])
    cloud_status = load_json_safe(GENERATED_DIR / "cloud_status.json", {})
    local_models = load_json_safe(DATA_DIR / "local_models.json", [])

    models = llm_data.get("models", [])
    updated_at = llm_data.get("updated_at", "N/A")
    total_llms = len(models)
    new_llms = sum(1 for m in models if m.get("is_new"))
    providers_count = len({m.get("provider") for m in models if m.get("provider")})

    total_cloud = len(cloud_services)
    no_card_cloud = sum(1 for c in cloud_services if not c.get("requires_card"))
    no_sleep_cloud = sum(1 for c in cloud_services if not c.get("has_sleep"))
    alive_cloud = (cloud_status.get("summary") or {}).get("alive", 0)

    lines = [
        f"> **Cập nhật tự động gần nhất:** `{updated_at}`",
        "",
        "| Chỉ số Radar | Giá trị |",
        "| :--- | :---: |",
        f"| Free LLM APIs hoạt động | **{total_llms}** ({providers_count} providers, **{new_llms}** `NEW`) |",
        f"| Free Cloud & DB Services | **{total_cloud}** ({no_card_cloud} không cần thẻ Visa, {no_sleep_cloud} không ngủ đông) |",
        f"| Trạng thái Link Cloud (`alive`) | **{alive_cloud}/{total_cloud}** |",
        f"| Local AI Models (Ollama) | **{len(local_models)}** (1.5B → 70B) |",
        "",
        "### Top 10 Free LLM Models mới nhất / nổi bật",
        "",
        "| Model | Provider | Context | Tools | Vision | Trạng thái |",
        "| :--- | :--- | :---: | :---: | :---: | :---: |",
    ]

    top_models = sorted(
        models,
        key=lambda m: (
            1 if m.get("is_new") else 0,
            str(m.get("first_seen") or ""),
            int(m.get("context_length") or 0),
        ),
        reverse=True,
    )[:10]

    for m in top_models:
        name = str(m.get("name") or m.get("model_id")).replace("|", "\\|")
        docs_url = m.get("docs_url") or ""
        name_cell = f"[{name}]({docs_url})" if docs_url else name
        provider = str(m.get("provider") or "").replace("|", "\\|")
        ctx = format_context(int(m.get("context_length") or 0))
        tools = "✅" if m.get("supports_tools") else "—"
        vision = "✅" if m.get("supports_vision") else "—"
        badge = "`NEW`" if m.get("is_new") else "Active"
        lines.append(f"| {name_cell} | {provider} | `{ctx}` | {tools} | {vision} | {badge} |")

    return "\n".join(lines)


def main() -> int:
    if not README_PATH.exists():
        print(f"[ERROR] {README_PATH} does not exist.", file=sys.stderr)
        return 1

    content = README_PATH.read_text(encoding="utf-8")
    pattern = re.compile(
        rf"{re.escape(START_MARKER)}.*?{re.escape(END_MARKER)}",
        flags=re.DOTALL,
    )

    if not pattern.search(content):
        print(f"[ERROR] Markers {START_MARKER} ... {END_MARKER} not found in README.md", file=sys.stderr)
        return 1

    auto_block = f"{START_MARKER}\n{build_auto_section()}\n{END_MARKER}"
    updated = pattern.sub(auto_block, content, count=1)
    README_PATH.write_text(updated, encoding="utf-8")

    print(f"[OK] Updated auto-stats section in {README_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
