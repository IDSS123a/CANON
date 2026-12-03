# DECISION LOG — Pedagoško vodstvo Webapp

Konvencija: DEC-XX · status (PRIHVACENO / OTVORENO / ODLOZENO) · izvor (D = direktor, M = mandat, P = plan PDF, C = commander).

| ID | Odluka | Status | Izvor | Obrazloženje |
|---|---|---|---|---|
| DEC-01 | Lokacija: `IDSS/_KANON/09_IZVJESTAJI/Pedagosko-vodstvo/webapp`; objava `/Pedagosko-vodstvo/` proširenjem postojećeg deploy workflow-a | PRIHVACENO | D (OD-01) | Odobreno 2026-12-02 |
| DEC-02 | Baza: isti Supabase projekat, nova shema `lider`, funkcije `idss_pv_*` | PRIHVACENO | D (OD-02) | Psiholog obrazac (odvojena shema) |
| DEC-03 | Nalozi: kreiraju se u Supabase Auth kod primopredaje; račun bez profila nema pristup | PRIHVACENO | D (OD-03) | — |
| DEC-04 | Model: predaja + vraćanje + odobravanje + zaključavanje (mandat §5.2) | PRIHVACENO | D (OD-04) | — |
| DEC-05 | Rok podnošenja 5. dan sljedećeg mjeseca (prvi radni dan poslije); dopuna 3 radna dana; konfigurabilno | PRIHVACENO | D (OD-05) | isto kao Pedagog |
| DEC-06 | Pristup uprave: izvještaji, KPI, rizici, odluke; bez operativnih bilješki o slučajevima | PRIHVACENO | D (OD-06) | — |
| DEC-07 | KPI katalog po mandatu §6.3/6.4 i planu §15; ukupni procenat = ostvareni/primjenjivi × 100; N/A i MISSING_DATA van nazivnika | PRIHVACENO | D (OD-07) | — |
| DEC-08 | Kalendar radnih dana: ručni unos `neradni_dani` (kao Pedagog) | PRIHVACENO | D (OD-08) | — |
| DEC-09 | Datum početka mandata unosu u profilu; pregledi 30/90/180 računaju se od njega, stvarni datumi se unose | PRIHVACENO | D (OD-09) | — |
| DEC-10 | Prilozi: v1.0 bez uploada datoteka; dokazi kao referenca/tekst | PRIHVACENO | D (OD-10) | — |
| DEC-11 | Predlošci: prilozi A–N iz plana standardizovani kao cjeline izvještaja i registara | PRIHVACENO | D (OD-11) | — |
| DEC-12 | Rokovi čuvanja/arhiviranja | OTVORENO | D (OD-12) | Zahtijeva zakonsku potvrdu; v1.0 ne briše ništa automatski |
| DEC-13 | Vlasnik aplikacije/podataka/produkcije | OTVORENO | D (OD-13) | Za primopredaju (M07) |
| DEC-14 | Mentorirana osoba IMH: „Amina Hrustemović" (mandatov oblik; PDF kaže „Armina") | PRIHVACENO | D (OD-14) | Nekonzistentnost izvora zabilježena |
| DEC-15 | Raspored 20+20 i fond sati: unos kao konfiguracija, ne koristi se za obračun do formalne potvrde | PRIHVACENO | D (OD-15) | — |
| DEC-16 | AI modul: ne u v1.0 (kao `psih-ai-ocjena`), razmotriti nakon stabilizacije | ODLOZENO | D (OD-16) | — |
| DEC-17 | Odstupanje steka: čisti JS u jednom HTML umjesto TypeScript/Zod (E-1/E-2) — primjenjuje se institucionalni obrazac Pedagog/Psiholog | PRIHVACENO | C (M-16) | Konzistentnost platforme |
| DEC-18 | DOCX izvoz: ne u v1.0; štampa/PDF | PRIHVACENO | M §14.4 | samo ako institucionalno opravdano |
| DEC-19 | Brisanje zapisa: samo lider, uz obavezan razlog, uz audit zapis | PRIHVACENO | M §13.1 | kontrolisano brisanje |
| DEC-20 | Karton lidera potvrđen: Amina Rizvan Habul, magistar pedagogije, IMH i IDSS, amina.habul@outlook.com, početak mandata 2027-01-04; prikaz na prijavnom ekranu | PRIHVACENO | D | poruka direktora, 02.12.2026 |
| DEC-21 | Fotografija lidera ugrađena kao data URI (CSP: img-src data:) — ne koristi se spoljni hosting | PRIHVACENO | C (E-1) | samostalan index.html, bez CDN-a |
| DEC-22 | Direktor IDSS i IMH: Davor Mulalić (direktor@idss.ba); admin nalog se definiše kod primopredaje (DEC-13) | PRIHVACENO | D | isti Supabase projekat (DEC-02) |
| DEC-23 | Seed neradnih dana identičan aplikaciji Pedagog (06_NERADNI_DANI.sql): 2026-11-25 Dan državnosti BiH, 2027-01-01 Nova godina | PRIHVACENO | D (OD-04/OD-08) | “preuzmi jednako kao u web apps 1. i 2.” |
| DEC-24 | v1.0.1: Supabase veza ugrađena u index.html (anon/publishable ključ); panel „Postavke veze“ samo kao rezervni mehanizam; demo režim uklonjen iz korisničkog sučlja — prijava isključivo e-pošta + lozinka | PRIHVACENO | D | zahtjev direktora: „funkcionalno Username + Password, ništa više ne unosim, nema demo podataka“ |
| DEC-25 | v1.0.2: UI/UX harmonizovan sa aplikacijama Pedagog i Psiholog — tamna gornja traka (crna + mesing #FFCB29), plava navigacija (#035EA1), bijele kartice, isti tipografija/dugmad/čipovi; prijava na tamnoj pozadini; sidebar uklonjen | PRIHVACENO | D | zahtjev direktora: “identno kao web apps Pedagog i Psiholog“ |
| DEC-26 | v1.0.3: kompletni tamni dizajn preuzet 1:1 iz produkcijske aplikacije Pedagog (cijeli deployed CSS uklj. dark-theme sloj: `--paper:#0B1622`, `--field:#07101A`, `--blue:#35C3F5`, `--amber:#FFD65A`); prijava identična Pedagog logici: logo kao direktan dječak `.prijava`, `.polje` wrapperi s uppercase svijetloplavim oznakama (#8FD3F7), `.dugme.zlato` „Prijavi se\u201c s žutim sjajem, `.prijava` okvir #08ABE6 + mesingov gornji rub #FFCB29 | PRIHVACENO | D | screenshotovi direktora: prethodni light-theme pokušaj (DEC-25) odbijen |
| DEC-27 | v1.0.4: (a) UKLONJEN korijenski uzrok — `tests/run.sh` je pri svakom pokretanju izvršavao `python3 build.py` bez `--url/--kljuc` i time **pregazio index.html i uklonio ugrađenu Supabase vezu** prije commita (v1.0.1–v1.0.3 isporučene bez konfiguracije); build bez parametara sada ide u privremeni fajl, a s `SUPABASE_URL`/`SUPABASE_KEY` varijablama u index.html; (b) panel „Postavke veze sa Supabase-om" potpuno uklonjen iz UI-ja — prijava je isključivo e-pošta + lozinka, a ako veza nije dostupna prikazuje se poruka „Veza sa serverom nije dostupna. Obratite se administratoru"; (c) novi render e2e test (tests/e2e/render.mjs, jsdom, čisti kontekst bez localStorage) integriran u run.sh — dokazuje: konfiguracija ugrađena, nema panela, nema demoa, nema JS grešaka | PRIHVACENO | D + forenzička analiza | dokaz: web_fetch live stranice pokazao panel u DOM-u; grep po commitovima 1e3cf0d/f4fe671/14cd1da = 0× `window.IDSS_CONFIG=` |
| DEC-28 | v1.0.5: javne RPC ulazne tačke `public.idss_pv_*` (13 naredbi, `004_public_rpc.sql`) po obrascu Psiholog (`public.idss_psih_*`): tanke `security invoker` delegacije prema `lider.idss_pv_*`, EXECUTE samo `authenticated`, `anon` oduzet, `idss_pv_dodaj_profil` namjerno neobavijen (setup, SQL Editor, current_user zaštita) — uklonjena ovisnost o Data API → Exposed schemas (dokaz: PGRST202 uporan iako je direktor potvrdio podešavanje; PostgREST pretraživao samo `public`) | PRIHVACENO | D + forenzička analiza | klijent (api.js) se ne mijenja — isti RPC putanje |
| DEC-29 | v1.0.6: popravljen prazan ekran „Mjesečni izvještaj" — router `idi()` u ui_osnova.js referencirao goli `ekranIzvjestaj` (definisan u IIFE ui_izvjestaj.js, izložen samo kao `UI.ekranIzvjestaj`) → ReferenceError pri kliku, bez poruke (`.catch` se nije vezao); ujedno `idss`/`imh` strelice dvaput pozivale `registarEkran` fabriku (`.catch is not a function`). Ruter: `UI.ekranIzvjestaj` + `Moduli.ekranUstanova(...)` direktno + `Promise.resolve(...).catch(...)` zaštita. Novi router e2e (tests/e2e/router.mjs): svih 15 ekrana MORA renderovati sadržaj u #glavni (greška → vidljiva poruka, nikad prazno) | PRIHVACENO | D (screenshot) | dokaz: screenshot praznog sadržaja uz vidljivu navigaciju |
