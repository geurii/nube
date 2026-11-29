#!/usr/bin/env python3
"""One isolated browser agent; localhost-only by design."""
import json, os, sys, time
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

agent_id = int(os.getenv("AGENT_ID", "1"))
base_url = os.getenv("BASE_URL", "http://127.0.0.1:8765")
watch_seconds = max(1, min(int(os.getenv("WATCH_SECONDS", "8")), 30))
parsed = urlparse(base_url)
if parsed.scheme != "http" or parsed.hostname not in {"127.0.0.1", "localhost"}:
    raise SystemExit("Safety stop: BASE_URL must be local HTTP (localhost/127.0.0.1).")
if not parsed.port:
    raise SystemExit("BASE_URL must include an explicit local port.")

result = {"agent_id": agent_id, "target": base_url, "requested_seconds": watch_seconds, "played_seconds": 0.0, "status": "started", "error": None, "started_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()
        page.goto(base_url, wait_until="domcontentloaded", timeout=20000)
        page.locator("#test-video").wait_for()
        page.evaluate("document.querySelector('#test-video').muted = true")
        page.evaluate("document.querySelector('#test-video').play()")
        page.wait_for_function("document.querySelector('#test-video').currentTime > 0", timeout=15000)
        start = time.monotonic()
        while time.monotonic() - start < watch_seconds:
            state = page.evaluate("""() => { const v=document.querySelector('#test-video'); return {t:v.currentTime,ended:v.ended}; }""")
            if state["ended"]: break
            time.sleep(0.25)
        final = page.evaluate("""() => ({t:document.querySelector('#test-video').currentTime})""")
        result["played_seconds"] = round(float(final["t"]), 2)
        result["status"] = "passed" if result["played_seconds"] > 0 else "failed"
        context.close(); browser.close()
except Exception as exc:
    result["status"] = "failed"; result["error"] = str(exc)[:500]
Path("results").mkdir(exist_ok=True)
Path(f"results/agent-{agent_id:02d}.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
print(json.dumps(result))
if result["status"] != "passed": sys.exit(1)
