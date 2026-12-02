# M01 — Audit postojećeg stanja

Datum: 2. 12. 2026. · Obuhvat: aplikacije pedagoga i psihologa, repozitorij CANON, relevantni CANON dokumenti. Pravilo: što nije potvrđeno, označeno je **NEPOTVRĐENO**.

## 1. Nalazi (sažetak)

1. Obje aplikacije rade na istoj tehničkoj osnovi: jedna HTML datoteka, Supabase Auth i PostgreSQL funkcije, objava preko GitHub Actions i Pages. Nova aplikacija može ići istim putem.
2. Aplikacija psihologa je novija i čistija; uzima se kao tehnički uzorak. Izgled i obrazac izvještavanja važe za obje.
3. Upute za pedagoga u CANON-u su zastarjele: opisuju Google Sheets i Apps Script, a produkcija koristi Supabase.
4. U CANON-u nema nikakvog materijala o IMH-u.
5. Iz svog okruženja nisam mogao provjeriti stvarnu produkcijsku bazu ni postavke Supabase projekta.

## 2. Inventar izvora

| Izvor | Putanja ili adresa | Status |
| --- | --- | --- |
| Aplikacija pedagoga (produkcija) | `https://internationale-deutsche-schule-sarajevo.github.io/CANON/` | Potvrđeno od direktora; sadržaj = `Pedagog/webapp/index.html` |
| Aplikacija psihologa (produkcija) | `…/CANON/Psiholog/` | Potvrđeno od direktora; sadržaj = `Psiholog/webapp/index.html` |
| Repozitorij | `Internationale-Deutsche-Schule-Sarajevo/CANON`, grana `main` | Potvrđeno |
| Tok objave | `.github/workflows/deploy-pedagog.yml` (objavljuje obje aplikacije) | Potvrđeno |
| Mandat | `mandates/00_MANDAT_AMINA_HABUL_v1.0.0.md` (SHA-256 počinje 048c82619e2dc791) | Dobiveno od direktora |
| Pravilo memoranduma | `90_TEMPLATES/_PRAVILO_MEMORANDUMA.md`, potvrđeno 1. 8. 2026. | Potvrđeno |
| QMS procedure | `03_QMS_ISO_9001/Procedure` (QP_01 … QP_08, uključujući QP_04 i QP_05) | Postoji; QP_04 nije pročitan u ovom prolazu |
| Plan rada | `02_PEDAGOGIJA_KURIKULUM/Planovi_rada…/IDSS_Implementacioni_Plan_2026-2027.docx` | Postoji; nije pročitan u ovom prolazu |

## 3. Aplikacije pedagoga i psihologa

| Stavka | Pedagog | Psiholog |
| --- | --- | --- |
| Ulazna datoteka | `index.html` (oko 0,5 MB) | `index.html` (oko 1 MB, sadrži sliku) |
| Izvor koda | `src/` (api, logika, scena3d, ui_*, stil, shell) | `src/` (api, logika, scena, ui*, stil_a, avatar, mis) + `build.py` |
| Backend | Supabase, šema `public`, 11 funkcija `idss_*` | Isti projekat, šema `psih`, funkcije `idss_psih_*` |
| Prijava | Supabase Auth, e-pošta i lozinka | Isto |
| Uloga | Iz tabele profila na serveru | Isto |
| Pohrana | Tabele sa zaštitom redova bez politika; pristup samo preko funkcija | Isto |
| Izvještaji | Jedan dokument po mjesecu, snimak pri predaji, revizorski trag | Isto |
| Testovi u repozitoriju | SQL testovi toka, rizika i napada; paritet JS/SQL; paralelni; 8 testova u pregledniku | Python testovi toka, napada, pariteta, AI funkcije; 2 testa u pregledniku |
| AI | Edge funkcija `ai-ocjena` (koda nema u repozitoriju) | `psih-ai-ocjena` (u repozitoriju) |
| Poznata ograničenja | Mape `src/` i `build.py` ne odgovaraju `index.html` od 20. 10. 2026. | Mapa pregledana samo kroz izgradnju |

Mapa funkcionalnosti (obje): prijava, početna, uređivač po koracima, predaja, pregled direktora, vraćanje na doradu, odobravanje, preporuke s odlukom, registar rizika s prenosom, arhiva, stranica s pravilima, štampa na memorandumu, mobilni prikaz.

## 4. Razlike između izvora

| Razlika | Detalj | Uticaj |
| --- | --- | --- |
| Upute naspram produkcije | `00_START_HERE`, `01`, `02` pedagoga: Google Sheets + Apps Script, „bez Supabase“. Produkcija: Supabase | Direktor je ranije odobrio Supabase; izmjena uputa nije primijenjena (`docs/CANON_PRIJEDLOG_IZMJENA.md`). Vidi N-01 |
| `src/` naspram `index.html` (pedagog) | `index.html` zamijenjen 20. 10. 2026. novim izgledom | Autoritativna je `index.html` |
| Rok izvještaja | Pedagog i psiholog: 5. u mjesecu, pomjeren na radni dan. Mandat: 5. radni dan | Odluka D-02 |
| Bodovi i rangovi | Postoje u obje aplikacije. Mandat ih zabranjuje za zaposlenike | Odluka D-01 |
| Jezik koda | Upute pedagoga: engleski. Postojeći kod: bosanski nazivi | Odluka D-08 |

## 5. Neprovjereno (NEPOTVRĐENO)

- Da li SQL u `Pedagog/webapp/supabase/ALL_001-004.sql` odgovara stvarnoj produkcijskoj bazi.
- Kod funkcije `ai-ocjena` u produkciji.
- Postavke Supabase projekta: provjera JWT-a, plan, sigurnosne kopije, regija.
- Vlasnik repozitorija, Supabase projekta i produkcijskog okruženja.
- Dokumenti „Commander v1.6.2“ iz uputa pedagoga: nisu u repozitoriju.
- Sadržaj QP_04 i plana rada 2026/27.

## 6. Šta se može direktno preuzeti

Prijava i sesija; okvir (zaglavlje, navigacija, kartice, modali, poruke); izgradnja jedne datoteke i zaštitna politika preglednika; tok predaje s revizijom, snimcima i revizorskim tragom; kontrola istovremenih izmjena i zaštita od dvostrukog slanja; kalendar neradnih dana; registar rizika koji se prenosi; preporuke s odlukom uprave; štampa na memorandumu; okvir za testove (paritet JS/SQL, napadni testovi, testovi u pregledniku).

## 7. Šta se mora prilagoditi ili je novo

Prilagoditi: struktura izvještaja (15 cjelina, dvije ustanove), statusi preporuka i rizika, rok, štampa.
Novo: dnevnik aktivnosti, KPI obračun, tri tranzicije, plan razvoja potencijala, mentorstvo, formalni pregledi 30/90/180, pregled uprave s ograničenim uvidom.
Ne preuzima se: bodovi, rangovi, slavlje pri odobrenju, AI ocjena.

## 7a. Rizici

Osjetljivi podaci o djeci u slobodnom tekstu (server ne prepoznaje imena); nepotvrđeni KPI ciljevi u mandatu; objava iz javnog repozitorija (ako CANON postane privatan, objava prestaje); nema IMH izvora u CANON-u.

## 8. Sljedeći korak

Prihvatanje M01–M04 (direktor). Do tada nema koda. Otvorena pitanja su u `DECISION_LOG.md`.
