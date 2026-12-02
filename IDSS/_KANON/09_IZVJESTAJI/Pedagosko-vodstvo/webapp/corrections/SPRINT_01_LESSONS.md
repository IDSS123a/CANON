# Sprint 01 lessons (Commander M-13 / M-18)

Period: implementation of M01–M06 for the Pedagoško vodstvo webapp.

## What went wrong and was corrected

1. **Dead code left in `src/ui_moduli.js`** — a first `ekranRizici` definition
   (wrong key `upozorenja` instead of `upozorenje`) and a broken `ponovo`/`ekran`
   scaffold survived into the "finished" file. Fix: removed the dead block,
   routed all refreshes through `ponovoIscrtaj()`, and made the registry screen
   rebuild its table from fresh data on refresh instead of reusing stale nodes.
   Lesson: run `node --check` on every source file immediately after writing,
   not at the end of the sprint.

2. **KPI `da/ne` rule checked the wrong column** — `idss_pv_obracun` tested
   `d.cilj like '%da/ne%'`, but the unit marker lives in `kpi_definicije.jedinica`
   (for `IZVJESTAJ_NA_VRIJEME` the `cilj` is `Da`). The KPI would silently have
   been excluded from every monthly score. Fix: `d.jedinica like '%da/ne%'`,
   covered by `tests/20_kpi.sql`.
   Lesson: write the SQL assertions for calculation rules in the same sprint as
   the calculation, not after it.

3. **Stray `{src,supabase,mandates,docs,tests` directory** created by a
   shell-quoted `mkdir`. Fix: removed; lesson: quote/verify directory creation
   commands.

## Carried into the next sprint

- `tests/run.sh` is the single entry point: static checks always run, SQL
  assertions need `DATABASE_URL`, browser e2e needs Playwright.
- SQL was parse-validated (pglast) but **not executed** against a real
  PostgreSQL/Supabase instance — apply `supabase/ALL_001-003.sql` and run
  `DATABASE_URL=... tests/run.sh` before production activation (M07).
