"""Contract validation tests for curated JSON datasets in data/."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA_DIR = ROOT / "data"


def test_manual_llm_providers_contract() -> None:
    items = json.loads((DATA_DIR / "manual_llm_providers.json").read_text(encoding="utf-8"))
    assert isinstance(items, list)
    assert len(items) >= 12

    required_keys = {
        "id",
        "provider",
        "name",
        "model_id",
        "base_url",
        "context_length",
        "rate_limit",
        "openai_compatible",
        "supports_tools",
        "supports_vision",
        "requires_card",
        "tags",
        "first_seen",
        "docs_url",
    }
    seen_ids: set[str] = set()
    for item in items:
        assert required_keys.issubset(item.keys()), f"Missing keys in {item.get('id')}"
        assert item["id"] not in seen_ids, f"Duplicate id: {item['id']}"
        seen_ids.add(item["id"])
        assert item["base_url"].startswith("https://")
        assert isinstance(item["context_length"], int) and item["context_length"] > 0


def test_cloud_services_contract() -> None:
    items = json.loads((DATA_DIR / "cloud_services.json").read_text(encoding="utf-8"))
    assert isinstance(items, list)
    assert len(items) >= 20

    valid_categories = {"Frontend Hosting", "Backend Hosting", "Database", "Storage & Auth"}
    seen_ids: set[str] = set()
    for item in items:
        assert item["id"] not in seen_ids, f"Duplicate id: {item['id']}"
        seen_ids.add(item["id"])
        assert item["category"] in valid_categories
        assert isinstance(item["requires_card"], bool)
        assert isinstance(item["has_sleep"], bool)
        assert item["url"].startswith("https://")
        assert isinstance(item["env_var_name"], str) and len(item["env_var_name"]) > 0


def test_local_models_contract() -> None:
    items = json.loads((DATA_DIR / "local_models.json").read_text(encoding="utf-8"))
    assert isinstance(items, list)
    assert len(items) >= 12

    seen_ids: set[str] = set()
    for item in items:
        assert item["id"] not in seen_ids, f"Duplicate id: {item['id']}"
        seen_ids.add(item["id"])
        assert item["ollama_cmd"].startswith("ollama run ")
        assert item["min_vram_gb"] > 0
        assert item["min_ram_gb"] > 0
        assert len(item["best_for"]) > 0
