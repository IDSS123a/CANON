# PROJECT CONTEXT AND NON-NEGOTIABLES — Pedagoško vodstvo

## Institutional context
- Primary user: Amina Habul — pedagoško liderstvo (pedagoško vodstvo) for IDSS (grades I–IX) and IMH (Montessori preschool).
- Governance source documents (authoritative for business rules):
  1. `ACA_MANDATE_AMINA_HABUL_PEDAGOSKO_LIDERSTVO_WEB_APP_v1.0.0.md`
  2. `Plan_pedagoskog_liderstva_Amina_Habul_IDSS_IMH.pdf`
- Reference applications (institutional pattern, in production): `09_IZVJESTAJI/Pedagog/webapp` and `09_IZVJESTAJI/Psiholog/webapp`.

## Non-negotiables
1. Same architectural family as Pedagog/Psiholog: one standalone `index.html` + Supabase schema + RPC-only access.
2. Deployment inside CANON via the existing GitHub Pages workflow, path `/Pedagosko-vodstvo/`.
3. UI language: Bosnian (Latin script). Code and technical docs: English.
4. No modification of Pedagog or Psiholog apps, tables or workflows by this project (only the shared deploy workflow gains a path — approved as OD-01).
5. Missing data is never shown as zero. `N/A` and `MISSING_DATA` are distinct states.
6. Safety & Compliance Override: a serious child-protection, safety or legal-compliance failure is a direct failure of the relevant criterion, independent of the aggregate percentage.
7. Submitted reports are immutable; every submission creates a snapshot; returns keep history and the Director's note.
8. Mentoring is developmental, not disciplinary. No ranking of children or staff, no automatic diagnostic or labelling, no quotas for talent development.
9. Urgent/child-protection cases never wait for the monthly cycle; the app must display this warning wherever risks are entered.
10. Open decisions are tracked in `docs/DECISION_LOG.md` and must not be silently resolved by the ACA.

## Resolved decisions (Director, this session)
- OD-01 Location: `IDSS/_KANON/09_IZVJESTAJI/Pedagosko-vodstvo/webapp` (hyphen form) — approved.
- OD-02..OD-16: approved per the ACA proposal in the development plan (see `docs/DECISION_LOG.md`).

## Explicit exclusions
- No AI scoring module (OD-16 — deferred until the app is stable).
- No DOCX export in v1.0 (print/PDF via browser print; DOCX only if institutionally justified later).
- No public access, sign-ups, or anonymous sessions.
