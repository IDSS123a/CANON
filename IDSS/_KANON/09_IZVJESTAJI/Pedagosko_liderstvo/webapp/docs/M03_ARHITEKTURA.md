# M03 — Arhitektura i ugovor podataka

Verzija: 0.1 (prijedlog za prihvatanje) · Datum: 2. 12. 2026. · Oslanja se na M01, M02 i odluke D-01 do D-09.

## 1. Arhitektura

| Sloj | Odluka | Zašto |
| --- | --- | --- |
| Frontend | Jedna HTML datoteka, sastavljena iz modula (`src/`) skriptom `build.py`; isti izgled i navigacija kao postojeće aplikacije | Mandat 2.2; već provjereno u produkciji |
| Backend | Supabase (isti projekat): Auth i PostgreSQL. Nova šema `pl`; javne funkcije `idss_pl_*` | Odluka D-06; odvojeno od `public` i `psih` |
| Pristup podacima | Tabele nisu dostupne pregledniku. Zaštita redova je uključena bez ijedne politike, privilegije za `anon` i `authenticated` povučene; jedini ulaz su funkcije (`security definer`, prazan `search_path`) | Mandat 17.1: bez javnog pristupa bazi |
| Objava | Isti GitHub Actions tok; adresa `…/CANON/Pedagosko_liderstvo/` | Odluka D-06 |
| Konfiguracija | Javni URL i anon ključ u datoteci (javni po prirodi); tajne nikad u repozitoriju | Mandat 3.3, 17.1 |
| Izvoz | Štampa i PDF kroz preglednik na memorandumu; KPI i registri kao CSV (UTF-8, otvara se u Excelu) | DOCX nije u prvoj verziji |
| AI | Nema | D-05 |

## 2. Model podataka (šema `pl`)

Svaka tabela ima `id` (uuid), `kreirano`, `kreirao`, `izmijenjeno`, `izmijenio`, `revizija` (počinje od 1). Nijedan zapis se ne briše; promjene bitnih zapisa upisuju se u tabelu historije unutar iste funkcije.

| Tabela | Svrha | Ključne kolone |
| --- | --- | --- |
| `profili` | Korisnik i uloga | `id` (= auth), `ime`, `uloga` (autor, direktor, administrator), `aktivan`, `pocetak_mandata` |
| `ustanove` | IDSS, IMH | `kod`, `naziv` |
| `postavke` | Verzionisana konfiguracija (rok, pragovi, raspored sati) | `kljuc`, `vrijednost`, `verzija`, `vazi_od` |
| `neradni_dani` | Kalendar neradnih dana | `datum`, `naziv` |
| `kpi_definicije` | Verzionisane definicije KPI-jeva iz M02 | `kod`, `verzija`, `ustanova`, `vrsta`, `cilj`, `formula`, `vazi_od` |
| `izvjestaji` | Jedan po mjesecu | `godina`, `mjesec`, `status`, `ciklus`, `sadrzaj` (jsonb A–N), `dnevnik_potvrda`, `podnesen_u`, `rok` |
| `izvjestaj_snimci` | Nepromjenjiv snimak sadržaja i KPI obračuna pri svakoj predaji | `izvjestaj_id`, `ciklus`, `sadrzaj`, `kpi` |
| `aktivnosti` | Dnevnik za obje ustanove | `ustanova`, `vrsta`, `status` (planirano, realizovano, nije izvedeno, pomjereno), `planirani_datum`, `datum`, `trajanje_min`, `polja` (strukturirano po vrsti), `razlog`, `povjerljivo` |
| `aktivnosti_historija` | Promjene aktivnosti i pomjeranja termina | `aktivnost_id`, `prije`, `poslije`, `razlog` |
| `plan_stavke` | Plan mjeseca (cjelina M) | `godina`, `mjesec`, `ustanova`, `prioritet`, `cilj`, `aktivnost`, `rok`, `dokaz`, `veza_kpi` |
| `mentorski_ciljevi` | Razvojni ciljevi i koraci mentorirane osobe | `osoba`, `cilj`, `korak`, `rok`, `status`, `povjerljivo` |
| `planovi_potencijala` | Planovi razvoja potencijala; djeca samo pod šifrom | `ustanova`, `sifra`, `podrucje`, `izvori`, `plan`, `pregled_do`, `status` |
| `tranzicije`, `tranzicija_koraci` | Tri odvojena procesa i koraci | `proces` (imh_idss, pred_prvi, ix_srednja), `skolska_godina`, `plan`; koraci: `opis`, `odgovorni`, `rok`, `status`, `dokaz` |
| `preporuke` (+ historija) | Preporuke i korektivne mjere | `kod` (PRL-GGGG-NNN), `ustanova`, `oblast`, `prioritet`, `status` (7 iz M02), `rok`, `dokaz`, `odluka_uprave` |
| `rizici` (+ historija) | Rizici i hitne oznake | `kod`, `ustanova`, `kategorija` 1 do 4, `status`, `rok` ili „odmah“, `protokol_ref`, `ishod_pravovremeno` |
| `formalni_pregledi` | Pregledi 30, 90, 180 dana | `dan`, `datum`, `obuhvat`, `procjena`, `korekcije`, `odluke` |
| `odluke` | Zapisi odluka uprave | `tema`, `ustanova`, `tekst`, `datum`, `veza` |
| `revizorski_trag` | Dodavanje bez izmjene | `radnja`, `objekt`, `korisnik`, `vrijeme`; **bez sadržaja** |
| `brojaci` | Šifre PRL i RSK po godini | `vrsta`, `godina`, `zadnji` |

## 3. Ugovor funkcija (`idss_pl_*`)

Svaka funkcija vraća `{ok, kod, poruka, …}`; greške imaju stabilne kodove. Identitet dolazi iz sesije (`auth.uid()`), nikad iz parametara. Ustanova i period iz parametara provjeravaju se prema dozvoljenim vrijednostima i ovlaštenju.

| Grupa | Funkcije | Autor | Direktor | Admin |
| --- | --- | --- | --- | --- |
| Profil i početna | `profil`, `pocetna` | ✔ | ✔ (pregled) | ✔ (bez sadržaja) |
| Izvještaj | `izvjestaj_ucitaj`, `_kreiraj`, `_spremi`, `_podnesi` | ✔ | čitanje | — |
| Pregled uprave | `izvjestaj_vrati`, `_odobri`, `_otkljucaj`, `uprava_pregled`, `arhiva` | — | ✔ | arhiva |
| Dnevnik | `aktivnost_lista`, `_spremi`, `_status`, `dnevnik_potvrdi` | ✔ | agregati | — |
| Plan i kalendar | `plan_*`, `kalendar` | ✔ | čitanje | — |
| KPI | `kpi_obracun`, `kpi_izvoz` | ✔ | ✔ | — |
| Registri | `preporuka_*`, `rizik_*`, `hitno_oznaci`, `odluka_*` | ✔ | ✔ odluke | — |
| Mentorstvo, potencijali, tranzicije, pregledi | `mentorstvo_*`, `potencijal_*`, `tranzicija_*`, `pregled_*` | ✔ | agregati bez povjerljivog | — |
| Administracija | `admin_korisnici`, `admin_periodi`, `admin_postavke`, `admin_kpi`, `admin_neradni` | — | — | ✔ |

**Pravila svake funkcije:** provjera uloge i aktivnog profila; provjera ustanove i perioda; provjera `revizija` pri izmjeni; `zahtjev` (uuid) radi zaštite od dvostrukog slanja; upis u revizorski trag. Funkcije za direktora iz odgovora uklanjaju polja `povjerljivo`. Administrator vidi popise i brojeve, ne tekstove.

## 4. KPI obračun

Obračun radi server (`idss_pl_kpi_obracun`), ne preglednik; isti algoritam se ponavlja u JavaScriptu samo za prikaz. Test pariteta provjerava da JavaScript i SQL daju isti rezultat na nasumičnim ulazima. Snimak KPI-ja čuva se pri predaji i ne mijenja se pri promjeni definicija. Pragovi i statusi: M02, odjeljak 5.

## 5. Sigurnost i integritet

- Autentifikacija: Supabase Auth, e-pošta i lozinka; lozinke se ne unose u kod. Provjera JWT-a uključena na funkcijama (NEPOTVRĐENO za postojeće; za nove se postavlja u M08).
- Uloga se čita iz `pl.profili`, nikad iz podataka koje šalje preglednik.
- XSS: sav tekst se ispisuje kao tekst; zaštitna politika preglednika sa hešom skripti (kao kod psihologa). CSRF nije primjenjiv (token u zaglavlju, bez kolačića).
- Ograničenje pokušaja prijave daje Supabase Auth; osjetljive radnje (predaja, otključavanje) idu kroz iste funkcije s revizijom.
- Integritet: kontrola istovremenih izmjena, nepromjenjivi snimci, zaključan odobren izvještaj, bez brisanja.
- Revizorski trag bilježi: predaju, vraćanje, odobravanje, otključavanje, promjenu prava, izvoz osjetljivih podataka, hitnu oznaku.

## 6. Sigurnosne kopije i oporavak (AC-23)

Prijedlog: sedmični izvoz šeme `pl` (`pg_dump`) na institucionalno mjesto i probno vraćanje u lokalnu bazu prije objave. Automatske kopije i vraćanje u tački vremena zavise od Supabase plana (**NEPOTVRĐENO**). Postupak i dokaz probnog vraćanja ulaze u M08.

## 7. Struktura repozitorija

```
Pedagosko_liderstvo/webapp/
  index.html            (sastavljena aplikacija)
  build.py, src/        (moduli)
  supabase/pl/          (SQL po dijelovima + sve u jednom)
  lokalno/              (profili, neradni dani, provjera)
  tests/, e2e/          (SQL, paritet JS/SQL, napadni testovi, testovi u pregledniku)
  docs/, mandates/
```

## 8. Migracija

Nema podataka za preuzimanje; aplikacija počinje od nule. Skripte su idempotentne i verzionisane (`001_…`, `002_…`).
