# M03 — Architecture, Data Model, and API Contract

## Objective
Define a secure, maintainable implementation within the explicitly required lightweight stack.

## Required architecture
- `index.html`: one standalone frontend file with embedded CSS/JS, generated from `src/` by `build.py`.
- Supabase RPC functions (`idss_*`, SECURITY DEFINER): validation, authorization checks, data access, state transitions, and audit events.
- Supabase PostgreSQL: private storage with RLS on every table and no table grants to `anon`/`authenticated`; never open table access as a workaround.
- Supabase Edge Function `ai-ocjena`: AI assessment; its source is kept in `supabase/functions/`.
- Configuration documentation: explain where the Supabase URL, public anon key and non-secret settings are configured. No credentials or privileged secrets in the HTML.
- This supersedes the original Google Sheets + Apps Script architecture (see `docs/DECISION_LOG.md` D-01).

## Required outputs
- `ARCHITECTURE.md`
- `DATA_MODEL.md`
- `API_CONTRACT.md`
- `ACCESS_CONTROL.md`
- `DECISION_LOG.md`

## Data contract requirements
For every entity/field, document:
- Purpose and source.
- Type, requiredness, allowed values, validation, and length limits.
- Identifier and relationship rules.
- Creation/update/submission timestamps and actor.
- Editability by lifecycle state.
- Retention/archive behaviour only when confirmed.
- Whether it contains personal or confidential information.

## RPC contract
For each operation document:
- Operation name and input schema.
- Authentication and authorization method.
- Server-side validation.
- Allowed state transition.
- Response schema and error codes.
- Idempotency/duplicate handling.
- Audit event written.
- Rate/abuse considerations and expected payload limits.

## Critical security gate
Supabase Auth settings (sign-up disabled) and the profile roles must be validated against the actual intended user accounts. The frontend must not decide a user's role from editable browser state. Hiding a button is not authorization. If secure role separation cannot be demonstrated in the selected deployment model, mark the architecture BLOCKED and present the smallest viable decision to the Director.

## Acceptance criteria
- No unresolved contradiction between report workflow, schema, and API.
- Every read/write operation has an access rule.
- No privileged credential appears in client code.
- Submitted-report edits and audit history have explicit rules.
- The architecture stays within the confirmed stack.
