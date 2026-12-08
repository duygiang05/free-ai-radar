#!/usr/bin/env python3
"""Health-check pricing/homepage URLs listed in data/cloud_services.json."""

from __future__ import annotations

import concurrent.futures
import json
import ssl
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data"
GENERATED_DIR = DATA_DIR / "generated"
CLOUD_SERVICES_PATH = DATA_DIR / "cloud_services.json"
OUTPUT_PATH = GENERATED_DIR / "cloud_status.json"

REQUEST_TIMEOUT_SECONDS = 12
MAX_WORKERS = 8
USER_AGENT = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36 FreeAICloudRadar/1.0"
)


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def probe_url(url: str, method: str) -> tuple[int | None, str | None]:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        },
        method=method,
    )
    ctx = ssl.create_default_context()
    try:
        with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT_SECONDS, context=ctx) as resp:
            return int(resp.getcode() or 200), None
    except urllib.error.HTTPError as exc:
        return int(exc.code), str(exc.reason)
    except (urllib.error.URLError, TimeoutError, ssl.SSLError, OSError) as exc:
        return None, str(exc)


def check_service(service: dict[str, Any]) -> dict[str, Any]:
    service_id = str(service.get("id") or "")
    name = str(service.get("name") or service_id)
    url = str(service.get("url") or "")
    checked_at = utc_now_iso()

    if not url:
        return {
            "id": service_id,
            "name": name,
            "url": url,
            "status": "dead",
            "http_status": None,
            "latency_ms": 0,
            "note": "Missing URL",
            "checked_at": checked_at,
        }

    start = time.perf_counter()
    http_status, err = probe_url(url, "HEAD")

    # Many SaaS/CDN sites reject HEAD (405/403/400) or drop HEAD connections; retry with GET
    if http_status is None or http_status in (400, 403, 405, 429, 501):
        get_status, get_err = probe_url(url, "GET")
        if get_status is not None:
            http_status, err = get_status, get_err

    latency_ms = int((time.perf_counter() - start) * 1000)

    if http_status is not None and 200 <= http_status < 400:
        status = "alive"
        note = "OK"
    elif http_status in (401, 403, 429):
        # Anti-bot / WAF challenge — service page is reachable, just blocks automated probes
        status = "warning"
        note = f"HTTP {http_status} (anti-bot / rate-limit)"
    elif http_status is None:
        status = "warning"
        note = f"Timeout/Network: {err or 'unreachable'}"[:120]
    else:
        status = "dead"
        note = f"HTTP {http_status} ({err or 'error'})"[:120]

    return {
        "id": service_id,
        "name": name,
        "url": url,
        "status": status,
        "http_status": http_status,
        "latency_ms": latency_ms,
        "note": note,
        "checked_at": checked_at,
    }


def main() -> int:
    GENERATED_DIR.mkdir(parents=True, exist_ok=True)
    if not CLOUD_SERVICES_PATH.exists():
        print(f"[ERROR] Missing {CLOUD_SERVICES_PATH}", file=sys.stderr)
        return 1

    with CLOUD_SERVICES_PATH.open("r", encoding="utf-8") as f:
        services = json.load(f)

    results: list[dict[str, Any]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=MAX_WORKERS) as executor:
        futures = [executor.submit(check_service, svc) for svc in services]
        for fut in futures:
            try:
                results.append(fut.result())
            except Exception as exc:  # noqa: BLE001 - isolate per-service errors
                print(f"[WARN] Unexpected error checking service: {exc}", file=sys.stderr)

    # Preserve input ordering
    order = {svc["id"]: idx for idx, svc in enumerate(services)}
    results.sort(key=lambda r: order.get(r["id"], 9999))

    alive_count = sum(1 for r in results if r["status"] == "alive")
    warn_count = sum(1 for r in results if r["status"] == "warning")
    dead_count = sum(1 for r in results if r["status"] == "dead")

    payload = {
        "checked_at": utc_now_iso(),
        "summary": {
            "total": len(results),
            "alive": alive_count,
            "warning": warn_count,
            "dead": dead_count,
        },
        "services": {r["id"]: r for r in results},
    }

    with OUTPUT_PATH.open("w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)

    print(
        f"[OK] Checked {len(results)} cloud links "
        f"(alive={alive_count}, warning={warn_count}, dead={dead_count}) -> {OUTPUT_PATH}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
