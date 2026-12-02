#!/usr/bin/env python3
"""Browser smoke test for the Pedagosko vodstvo web app (Playwright, headless).

NOT RUN in the build sandbox (no display/browser). Run locally:
    pip install playwright && playwright install chromium
    python3 tests/e2e/smoke.py [putanja_do_index.html]

Checks:
  1. index.html boots without console errors (CSP intact).
  2. Login screen renders (e-mail + password fields).
  3. Demo login opens the dashboard and shows the KPI panel.
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parents[2]
target = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / "index.html"

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    page.goto(target.as_uri())
    page.wait_for_timeout(500)

    assert page.locator("#prijava-email").count() == 1, "login screen: e-mail field missing"
    assert page.locator("#prijava-lozinka").count() == 1, "login screen: password field missing"

    page.get_by_role("button", name="U\u0111i kao lider (demo podaci)").click()
    page.wait_for_timeout(800)

    body = page.inner_text("body")
    assert "Pedago\u0161ko vodstvo" in body, "dashboard: app title missing"
    assert "KPI" in body.upper(), "dashboard: KPI panel missing"

    browser.close()

if errors:
    print("CONSOLE ERRORS:")
    for e in errors:
        print(" -", e)
    sys.exit(1)
print("e2e/smoke.py: PASS")
