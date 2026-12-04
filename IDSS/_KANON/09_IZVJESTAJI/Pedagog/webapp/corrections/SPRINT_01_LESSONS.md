# Sprint 01 lessons (Commander M-13 / M-18)

Period: audit and fixes of 04.12.2026 (plan E-0 … E-7 approved by the Director).
Full evidence: audit report `IZVJESTAJ_REVIZIJE_PEDAGOG_2026-12-04.md` (sections A–E).

## What went wrong and was corrected

1. **Fixes were made directly in `index.html`** (commits 5af79fa, 3ddc88d,
   b767847, b1fc9f7). `src/` was left behind, so any rebuild would have silently
   dropped the AI card, print, UI and session fixes. Fix: all deployed code moved
   back into `src/`; a release build is verified byte-identical to the deployed
   page; `build.py` refuses to overwrite `index.html` without `--url/--kljuc`.
   Lesson: never edit the generated file; after every build compare it with the
   deployed one before committing.

2. **The AI Edge function was not in the repository** and pinned one model
   (`gemini-2.5-flash` + `thinkingBudget`), showing one generic message for every
   error. The cause stayed invisible to the Director and to support. Fix: deployed
   source committed unchanged as a baseline, then v7 with model chain, retry on
   400, HTTP code, trace and version in the message. Lesson: every deployed
   function lives in the repo, and user-facing errors carry a code and version.

3. **A fix was applied to one copy of a pattern but not its twin.** The session
   fix of b1fc9f7 went into `rpc()` but not `aiOcjena()` (no session check, a
   network failure wiped the session). Lesson: when fixing a pattern, search for
   every place that implements it.

4. **Deploy published the whole folder** (`cp -R`), including a setup SQL with
   personal data. Fix: the workflow copies only `index.html`. Lesson: publish an
   explicit allow-list, never a directory.

5. **Tooling on Windows:** the Edit/Write tools wrote CRLF into LF files
   (a 109-line diff for a 2-line change), and a shell heredoc dropped a
   backslash in Python. Lesson: check `grep -c $'\r'` and the diff size after
   every edit; avoid backslash escapes in generated code (`chr(92)`).

6. **Tests that depend on the calendar:** `tests/e2e/tok.py` expects a fixed
   month and fails in December although the app works. Not fixed in this sprint
   (test debt, recorded).

## Carried into the next sprint

- `tests/50_ai_funkcija.mjs` and `tests/e2e/ai_sesija.py` run against fakes:
  each also fails on the old version, which proves it detects the defect.
- Open for a Director decision: `supabase/05_PROFILI_PEDAGOG.sql` holds a real
  name and phone number in the public repository; mandates M05–M08 still
  describe Apps Script; removing the personal data from git history (E-1c).
