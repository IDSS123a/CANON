#!/usr/bin/env bash
# Test runner for the Pedagosko vodstvo web app.
# Usage: tests/run.sh
#
# Layers:
#   1. Static: node --check on all src/*.js, build.py, optional pglast SQL parse.
#   2. SQL assertions (10_tok.sql, 20_kpi.sql): run against a Postgres/Supabase
#      instance with the schema from supabase/ALL_001-003.sql applied.
#      Requires DATABASE_URL (libpq connection string). Skipped when unset.
#   3. Browser e2e (e2e/smoke.py): requires Playwright + Chromium. Skipped when
#      unavailable. Marked NOT RUN in M06 QA report for the sandbox.
set -u
cd "$(dirname "$0")/.."
fail=0
step() { printf '\n== %s ==\n' "$1"; }

step "Static: JS syntax"
for f in src/*.js; do
  node --check "$f" && echo "OK   $f" || { echo "FAIL $f"; fail=1; }
done

step "Static: build index.html"
# UPOZORENJE: build bez --url/--kljuc ugrađuje praznu konfiguraciju i smije se
# pisati samo u privremeni fajl — nikad direktno u index.html (DEC-27).
if [ -n "${SUPABASE_URL:-}" ] && [ -n "${SUPABASE_KEY:-}" ]; then
  python3 build.py --url "$SUPABASE_URL" --kljuc "$SUPABASE_KEY" || fail=1
else
  python3 build.py --out /tmp/pv_build_check.html && echo "OK   build check (privremeni fajl — index.html netaknut)" || fail=1
fi

step "Static: SQL parse (pglast, if installed)"
if python3 -c "import pglast" 2>/dev/null; then
  for f in supabase/001_osnova.sql supabase/002_rpc.sql supabase/003_sigurnost.sql supabase/004_public_rpc.sql supabase/ALL_001-004.sql; do
    python3 - "$f" <<'PY' || fail=1
import sys
from pglast import parse_sql
f = sys.argv[1]
n = len(parse_sql(open(f, encoding="utf-8").read()))
print(f"OK   {f} ({n} statements)")
PY
  done
else
  echo "SKIP pglast not installed (pip install pglast)"
fi

step "SQL assertions"
if [ -n "${DATABASE_URL:-}" ]; then
  for f in tests/10_tok.sql tests/20_kpi.sql; do
    echo "-- $f"
    psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f "$f" || fail=1
  done
else
  echo "NOT RUN  DATABASE_URL not set. Apply supabase/ALL_001-004.sql, then:"
  echo "         DATABASE_URL='postgresql://...' tests/run.sh"
fi

step "Render e2e (jsdom, clean context)"
if node -e "require('/tmp/node_modules/jsdom')" 2>/dev/null || node -e "require('jsdom')" 2>/dev/null; then
  NODE_PATH=/tmp/node_modules node tests/e2e/render.mjs || fail=1
else
  echo "NOT RUN  jsdom not installed (npm install jsdom)"
fi

step "Router e2e (jsdom, all 15 screens)"
if node -e "require('/tmp/node_modules/jsdom')" 2>/dev/null || node -e "require('jsdom')" 2>/dev/null; then
  NODE_PATH=/tmp/node_modules node tests/e2e/router.mjs || fail=1
else
  echo "NOT RUN  jsdom not installed (npm install jsdom)"
fi

step "Browser e2e (Playwright)"
if python3 -c "import playwright" 2>/dev/null; then
  if python3 tests/e2e/smoke.py 2>/tmp/pv_smoke_err.txt; then
    :
  elif grep -qiE "TargetClosedError|shared librar|Playwright was just installed|Executable doesn't exist" /tmp/pv_smoke_err.txt; then
    echo "NOT RUN  Chromium se ne može pokrenuti u ovom okruženju (nedostaju sistemske biblioteke)"
  else
    echo "FAIL  tests/e2e/smoke.py"; tail -20 /tmp/pv_smoke_err.txt; fail=1
  fi
else
  echo "NOT RUN  Playwright not installed (pip install playwright && playwright install chromium)"
fi

printf '\n== RESULT: %s ==\n' "$([ "$fail" -eq 0 ] && echo PASS || echo FAIL)"
exit "$fail"
