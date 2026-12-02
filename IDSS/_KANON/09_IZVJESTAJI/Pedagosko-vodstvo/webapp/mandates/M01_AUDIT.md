# M01 — Audit postojećeg stanja

Datum: 2026-12-02 (sandra sesija). ACA: Vibe Code. Metod: direktan pregled repozitorija CANON (klon, granica `main` @ fbea639), priloženih izvornih dokumenata i repozitorija `IDSS123a/commander` v1.9.0.

## A. Aplikacija Pedagog (`09_IZVJESTAJI/Pedagog/webapp`)
- Produkcijski obrazac: jedan `index.html` (2.598 linija) sastavljan `build.py` iz `src/` (api.js, logika.js, ui_osnova.js, ui_izvjestaj.js, scena3d.js, stil.css, shell.html). Bez vanjskih biblioteka; jedini vanjski resurs logotip IDSS-a.
- Backend: Supabase — Auth REST (`/auth/v1`) + PostgREST RPC (`/rest/v1/rpc/idss_*`), bez supabase-js; vlastiti sloj `api.js` (osvježavanje tokena, sessionStorage, ishod `{ok, kod, poruka}` uvijek u tijelu odgovora).
- Baza (`supabase/001_osnova.sql`): shema `interno`; tabele `profili` (uloga `pedagog|direktor`), `postavke` (rok 5. dan, dopuna 3 radna dana), `neradni_dani`, `izvjestaji` (statusi `nacrt|podnesen|vracen|odobren`, optimističko zaključavanje `revizija`, brojač `ciklus`, idempotencija `posljednji_zahtjev`), `izvjestaj_snimci`, `rizici`+`rizik_stanja`, `preporuke`, `revizorski_trag`.
- Testovi: 127 SQL tvrdnji, JS↔SQL paritet (503 slučaja), e2e (Playwright), sigurnosni testovi.
- Objava: `.github/workflows/deploy-pedagog.yml` → GitHub Pages, Pedagog na korijenu, Psiholog na `/Psiholog/`.

## B. Aplikacija Psiholog (`09_IZVJESTAJI/Psiholog/webapp`)
- Isti vizuelni i arhitektonski obrazac; isti Supabase projekat (`mundbastjijqnhpvdtzj.supabase.co`), odvojena shema `psih`, funkcije `idss_psih_*`, odvojene tabele. Pedagog se ne dira.
- Dodatak: Edge Function `psih-ai-ocjena` (Gemini; samo direktor). Za ovu aplikaciju izuzet (OD-16).

## C. Izvorni dokumenti
- `ACA_MANDATE_..._v1.0.0.md`: M01–M07 prolazi, uloge, navigacija (13 stavki), struktura izvještaja A–N, KPI katalog + pragovi + Safety Override, statusi izvještaja (prijedlog), entiteti (§13), obavezni ekrani (§18), obrasce (§19), testovi (§20), AC-01…AC-24, 18 otvorenih odluka (§23).
- `Plan_pedagoskog_liderstva...pdf` (40 str.): kapacitet 40h (20+20) — prijedlog za potvrdu; raspored pon–čet 8h, petak 4+4; pregledi 30/90/180; KPI tabele po ustanovi (≥4 posmatranja, ≥4 konsultacije, ≥4 mentorske sesije, ≥2 opažanja rada pedagoginje/pedagoga, ≥80 % preporuka sa statusom, ≥90 % roditeljskih konsultacija, izvještaj do 5. radnog dana); metodologija obračuna (ostvareni/primjenjivi × 100; N/P uz obrazloženje); mjesečni izvještaj u 14 odjeljaka; prilozi A–N.
- Nekonzistentnost izvora: PDF str. 14/18. naziva mentoriranu osobu IMH-a „Armina Hrustemović", mandat „Amina Hrustemović" → usvojen mandatov oblik (OD-14).

## D. Commander v1.9.0
CONSTITUTION M-1…M-24, FEATURE_LIFECYCLE (7 koraka), ENGINEERING_RULES E-1…E-27. Napomena: E-1/E-2 (TypeScript/Zod) nisu primjenjivi jer je institucionalni obrazac čisti JS u jednom HTML-u; odstupanje dokumentovano u DECISION_LOG (DEC-17, osnov M-16 „Stack Deviation Is a Path").

## E. Kao NEPOTVRĐENO ostaje
- Stvarna produkcija Pedagog/Psiholog na GitHub Pages (nije provjerena izliveći URL — repozitorijski dokazi dovoljni za obrazac).
- Identiteti naloga (kreiraju se kod primopredaje, M07).
