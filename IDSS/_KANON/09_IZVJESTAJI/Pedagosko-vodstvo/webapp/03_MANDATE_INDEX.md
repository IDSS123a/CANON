# MANDATE INDEX — Pedagoško vodstvo Webapp

Execution order (mandate M01–M07 from `ACA_MANDATE_..._v1.0.0.md`, mapped to Commander sprints):

| # | Dokument | Status | Artefakt |
|---|---|---|---|
| M01 | `mandates/M01_AUDIT.md` | DONE | Forensic audit of Pedagog/Psiholog apps, the two source documents and Commander — findings in this file |
| M02 | `mandates/M02_SPECIFIKACIJA.md` | DONE | Functional specification, KPI catalogue, statuses/workflow, acceptance criteria |
| M03 | `mandates/M03_ARHITEKTURA_I_PODACI.md` | DONE | Architecture, data model, API contract, security model |
| M04 | `mandates/M04_UI_UX.md` | DONE | Screen map, components, visual language alignment |
| M05 | Implementation (this codebase) | DONE (v1.0.0) | `src/`, `supabase/`, `build.py`, `index.html` |
| M06 | QA | PASS (revizija 05.12.2026.) | `tests/run.sh` na lokalnoj bazi sa sintetičkim podacima: `10_tok.sql`, `20_kpi.sql`, `30_tok.py` 67/67, `40_napad.py` 113/113, preglednik `e2e/tok.py` 56/56 (DEC-30 – DEC-33); ranije lekcije u `corrections/SPRINT_01_LESSONS.md` |
| M07 | Handoff | DONE (docs) | README + mandates + decision log; production activation requires Director (Supabase setup, accounts, merge) |

Each mandate below records: source evidence, decisions, and what was deliberately left as OPEN DECISION.
