"""Unit tests for scripts/diff_and_notify.py."""

from __future__ import annotations

import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT / "scripts") not in sys.path:
    sys.path.insert(0, str(ROOT / "scripts"))

import diff_and_notify  # noqa: E402


def test_is_within_new_window() -> None:
    now = datetime(2026, 12, 8, tzinfo=timezone.utc)
    assert diff_and_notify.is_within_new_window("2026-12-08", now) is True
    assert diff_and_notify.is_within_new_window("2026-12-02", now) is True
    assert diff_and_notify.is_within_new_window("2026-11-20", now) is False
    assert diff_and_notify.is_within_new_window("bad-date", now) is False
    assert diff_and_notify.is_within_new_window(None, now) is False


def test_send_telegram_skips_gracefully_without_secrets(monkeypatch, capsys) -> None:
    monkeypatch.delenv("TELEGRAM_BOT_TOKEN", raising=False)
    monkeypatch.delenv("TELEGRAM_CHAT_ID", raising=False)

    diff_and_notify.send_telegram_notification(
        added=[{"id": "x", "name": "Test Model", "provider": "Groq", "context_length": 128000}],
        removed=[],
        total=1,
    )
    captured = capsys.readouterr()
    assert "skipping Telegram notification" in captured.out
