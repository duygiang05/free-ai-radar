"""Unit tests for scripts/fetch_llm.py."""

from __future__ import annotations

import sys
import urllib.error
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT / "scripts") not in sys.path:
    sys.path.insert(0, str(ROOT / "scripts"))

import fetch_llm  # noqa: E402


def test_is_zero_price_variants() -> None:
    assert fetch_llm.is_zero_price("0") is True
    assert fetch_llm.is_zero_price("0.0") is True
    assert fetch_llm.is_zero_price(0) is True
    assert fetch_llm.is_zero_price("0.00001") is False
    assert fetch_llm.is_zero_price(None) is False
    assert fetch_llm.is_zero_price("invalid") is False


def test_infer_tags_detects_capabilities() -> None:
    tags = fetch_llm.infer_tags(
        model_id="qwen/qwen-2.5-coder-32b-instruct:free",
        name="Qwen 2.5 Coder 32B",
        context_length=131072,
        supports_vision=False,
        supports_tools=True,
    )
    assert "coding" in tags
    assert "high-context" in tags
    assert "tools" in tags


def test_fetch_openrouter_models_returns_none_on_network_error() -> None:
    with patch("urllib.request.urlopen", side_effect=urllib.error.URLError("timeout")):
        result = fetch_llm.fetch_openrouter_models({}, "2026-12-08")
    assert result is None
