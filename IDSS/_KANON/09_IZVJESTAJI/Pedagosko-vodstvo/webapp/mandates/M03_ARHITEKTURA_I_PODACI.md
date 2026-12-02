# M03 — Arhitektura, model podataka i API ugovor

## 1. Slojevi
```
[Browser] index.html (build.py) — UI + logika prikaza
     │  fetch: /auth/v1 (prijava, osvježavanje) · /rest/v1/rpc/idss_pv_* (sve operacije)
[Supabase] PostgreSQL: shema `lider` — tabele + SECURITY DEFINER funkcije + revizorski trag
```
- Nijedna tabela u `lider` nije dostupna klijentu direktno (`REVOKE ALL`); pristup samo kroz RPC s provjerom identiteta i uloge.
- Klijentska logika (`logika.js`) služi samo prikazu; poslovna pravila se provjeravaju na serveru (paritetni test).

## 2. Tabele (shema `lider`)

| Tabela | Ključna polja |
|---|---|
| `profili` | id=auth.users.id, ime, uloga `lider|direktor|admin`, aktivan, datum_pocetka (mandat → 30/90/180) |
| `postavke` | rok_dan=5, rok_dopune_radnih_dana=3, prag_zeleno=80, prag_zuto=50 |
| `neradni_dani` | datum, naziv |
| `izvjestaji` | godina+mjesec unique, status `nacrt|podnesen|vracen|odobren|zakljucan`, revizija, ciklus, sadrzaj jsonb (cjeline A–N), posljednji_zahtjev (idempotencija), rok_podnosenja, rok_dopune, podnesen_u, vracen_u, odobren_u, direktor_napomena, na_vrijeme |
| `izvjestaj_snimci` | izvjestaj_id, ciklus, sadrzaj jsonb — nepromjenjivi |
| `kpi_definicije` | kod PK, verzija, naziv, ustanova `IDSS|IMH|ZAJEDNICKO`, cilj, formula, izvor, aktivan |
| `kpi_rezultati` | kod+godina+mjesec+ustanova, stvarno numeric NULL, znak `OK|N/A|MISSING_DATA`, dokaz, razlog, korektivna_mjera, kritican_propust bool |
| `aktivnosti` | godina+mjesec, ustanova, vrsta, planirano bool, naslov, opis, datum, dokaz, kpi_kod |
| `mentorske_sesije` | osoba `ADNANA_AGIC|AMINA_HRUSTEMOVIC`, ustanova, datum, trajanje_min, tema, cilj, koraci, rok, sljedeci_termin, opazanja |
| `radionice` | ustanova, ciljna_grupa, tema, cilj, datum, evaluacija, primjena |
| `potencijali` | ustanova, domen, izvori, glas_djeteta, cilj, plan_obogacivanja, pregled, status |
| `tranzicije` | kod PK ×3; `tranzicije_koraci`: tranzicija_kod, godina, naziv, datum_plan, datum_real, status, dokaz |
| `preporuke` | ustanova, oblast, opis, prioritet, mjera, odgovorna, rok, status ×7, dokaz, datum_zatvaranja |
| `rizici` | ustanova, kategorija (4 nivoa), opis, datum_uocen, status, odgovorna, sljedeci_korak, rok |
| `pregledi` | vrsta `D30|D90|D180`, datum, obuhvat, procjena, rezultati, problemi, korekcije, odluke |
| `revizorski_trag` | vrijeme, aktor, akcija, entitet, entitet_id, sazetak jsonb |

## 3. API ugovor (RPC, odgovor uvijek `{ok, kod, poruka, ...}`)

| Funkcija | Uloge | Namjena |
|---|---|---|
| `idss_pv_profil()` | sve | profil + postavke + KPI definicije + datum početka mandata |
| `idss_pv_pocetna(p_godina, p_mjesec)` | sve | dashboard agregati |
| `idss_pv_izvjestaj(p_godina, p_mjesec)` | sve | izvještaj + snimci + aktivnosti + KPI rezultati |
| `idss_pv_spremi_nacrt(p_godina, p_mjesec, p_sadrzaj, p_revizija, p_zahtjev)` | lider | nacrt/vraćen; optimističko zaključavanje |
| `idss_pv_podnesi(p_godina, p_mjesec, p_revizija, p_zahtjev)` | lider | validacija + snimak + status `podnesen`, `na_vrijeme` |
| `idss_pv_vrati(p_godina, p_mjesec, p_napomena)` | direktor | `podnesen→vracen`, rok dopune 3 radna dana |
| `idss_pv_odobri(p_godina, p_mjesec, p_ocjena)` | direktor | `podnesen→odobren` |
| `idss_pv_zakljucaj(p_godina, p_mjesec)` | direktor/admin | `odobren→zakljucan` |
| `idss_pv_registar(p_tabela, p_godina, p_mjesec)` | sve | whitelist tabela (aktivnosti, kpi_rezultati, mentorske_sesije, radionice, potencijali, tranzicije_koraci, preporuke, rizici, pregledi) |
| `idss_pv_registar_upis(p_tabela, p_podatak)` | lider | whitelist + per-table validacija + audit |
| `idss_pv_registar_brisi(p_tabela, p_id, p_razlog)` | lider | kontrolisano brisanje uz obavezan razlog + audit |
| `idss_pv_dodaj_profil(email, ime, uloga, datum_pocetka)` | samo postgres | setup (vlasnik baze) |
| `idss_pv_obračun(p_godina, p_mjesec)` | sve | ukupni procenti po ustanovi + status pragova + override |

Pomoćne funkcije: `lider.radi_dan(d)`, `lider.rok_podnosenja(g,m)`, `lider.dodaj_radne_dane(d,n)`, `lider.trenutna_uloga()`.

## 4. Sigurnosni model
- Auth: Supabase Auth (e-pošta + lozinka), bez javnih registracija.
- Autorizacija: svaka RPC funkcija poziva `lider.trenutna_uloga()`; nalog bez profila → odbijeno (`NEOVLASTEN`).
- IDOR: identitet i period uvijek iz sesije/parametara provjerenih serverom; klijent ne bira ulogu.
- Validacija na klijentu i serveru; zaštita od dvostrukog slanja (`posljednji_zahtjev`) i konkurentnih izmjena (`revizija`).
- Revizorski trag: podnošenje, vraćanje, odobrenje, zaključavanje, upis/brisanje registra, izmjena prava.
- Tajne: samo anon ključ (može biti ugrađen); service_role nikad.

## 5. Backup/restore
Standardni Supabase mehanizmi (daily backup projekta) + uputa: export `lider.*` SQL dump prije svake objave; snimci izvještaja su nepromjenjivi pa je oporavak po tački vremena moguć bez gubitka podnesenih verzija.
