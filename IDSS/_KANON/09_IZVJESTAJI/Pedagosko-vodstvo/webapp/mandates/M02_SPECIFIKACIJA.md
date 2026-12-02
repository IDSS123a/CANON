# M02 — Zahtjevi i kriteriji prihvatanja (specifikacija)

## 1. Korisnici i tokovi

### Lider (Amina Habul)
1. Prijava → Početna (aktivni mjesec, status izvještaja, KPI sažetak, otvorene preporuke, rokovi, upozorenja).
2. Evidencija aktivnosti po ustanovi (IDSS / IMH / zajedničko): planirano ili realizovano, dokaz, veza s KPI-jem.
3. KPI rezultati: unos stvarne vrijednosti ili `N/A` / `MISSING_DATA` uz razlog; dokaz; korektivna mjera.
4. Mjesečni izvještaj: cjeline A–N; nacrt se čuva (optimističko zaključavanje); validacija predaje; podnošenje; ponovna predaja nakon vraćanja.
5. Registar preporuka i rizika; kalendar; pregledi 30/90/180; arhiva s poređenjem mjeseci; štampa/PDF.

### Direktor
1. Prijava → pregled predatih izvještaja (sazetak, KPI, rizici, odluke).
2. Vraćanje na doradu s napomenom (rok dopune: 3 radna dana po postavkama).
3. Odobravanje i zaključavanje perioda.

### Admin
1. Postavke (rokovi, pragovi), neradni dani; bez prava na osjetljive sadržaje.

## 2. Statusi izvještaja i prijelazi (server-nameće)

```
nacrt ──podnesi──▶ podnesen ──odobri──▶ odobren ──zaključaj──▶ zakljucan
  ▲                   │
  └──(uređuje nacrt)──┘
podnesen ──vrati(direktor, napomena)──▶ vracen ──podnesi──▶ podnesen (ciklus+1, novi snimak)
```
- Prijelaze izvršava isključivo server (`idss_pv_*`); klijent ne mijenja status.
- Svako podnošenje kreira nepromjenjiv snimak (`izvjestaj_snimci`).
- `zakljucan` se ne mijenja (kontrolisani postupak van v1.0).

## 3. KPI katalog (seed — verzija 1)

Kod | Naziv | Ustanova | Cilj | Formula
---|---|---|---|---
`PLAN_RAZVOJA` | Početni plan pedagoškog razvoja (≥4 prioriteta) | ZAJEDNIČKO | Do 30. dana mandata | Dokaz postoji (da/ne)
`OPAZANJA` | Opažanja nastave / odgojno-obrazovnog rada | po ustanovi | ≥4 mjesečno | realizovano / 4
`KONSULTACIJE` | Konsultacije s nastavnicima/odgajateljima | po ustanovi | ≥4 mjesečno | realizovano / 4
`MENTORSKE_SESIJE` | Mentorske sesije (po mentoriranoj osobi) | po ustanovi | ≥4 mjesečno | realizovano / 4
`OPAZANJA_RADA_PEDAGOGA` | Opažanja rada mentorirane osobe | po ustanovi | ≥2 mjesečno | realizovano / 2
`PREVENTIVNE` | Preventivne/razvojne aktivnosti | po ustanovi | IDSS ≥1, IMH ≥2 mjesečno | realizovano / cilj
`RADIONICA_STRUCNO` | Radionica za stručne radnike | po ustanovi | ≥1 mjesečno | realizovano / 1
`PREPORUKE_STATUS` | Preporuke s dokumentovanim statusom | ZAJEDNIČKO | ≥80 % | sa statusom / ukupno otvorenih
`RODITELJSKE_KONSULTACIJE` | Roditeljske konsultacije realizovane ili pravovremeno ponovo zakazane | po ustanovi | ≥90 % | realizovane / zakazane
`IZVJESTAJ_NA_VRIJEME` | Mjesečni izvještaj predat u roku | ZAJEDNIČKO | Da | na vrijeme / 1

- Pragovi ukupne realizacije: zeleno ≥80 %, žuto 50–79 %, crveno <50 %.
- `N/A` i `MISSING_DATA` ne ulaze u nazivnik (server računa, klijent prikazuje).
- **Safety & Compliance Override:** `kpi_rezultati.kritican_propust = true` → ukupan status `KRITIČAN_PROPUST`, prikaz nezavisno od procenta.

## 4. Validacija predaje (server)
Obavezna polja: sažetak (B), završna procjena (N), odgovor na sve kategorije rizika visokog prioriteta (postoje zapis ili razlog), svaki KPI ima status. Nepotpun podatak → `{ok:false, kod:'VALIDACIJA', polja:[…]}`.

## 5. Rokovi
- Rok podnošenja: 5. dan sljedećeg mjeseca, pomjeren na prvi radni dan poslije (subota, nedjelja, `neradni_dani`). Računa server (`lider.rok_podnosenja`).
- Rok dopune nakon vraćanja: 3 radna dana.
- Pregledi 30/90/180: datum početka mandata iz profila lidera (`datum_pocetka`), stvarni datumi se unose.

## 6. Kriteriji prihvatanja (preslik AC-01…AC-24)
AC-01–AC-04: audit + obrazac + izvještaj A–N — pokriveno. AC-05: harmonizacijska cjelina sa 7-polnom analitičkom strukturom. AC-06–AC-09: KPI definicije, N/A≠0, pragovi, override. AC-10–AC-14: mentorstvo, radionice, potencijali, tri tranzicije, preporuke kroz mjesece. AC-15–AC-16: štampa/PDF, snimci i historija. AC-17–AC-19: RPC autorizacija, minimizacija podataka, revizorski trag. AC-20: testovi (v. M06). AC-21: objava nakon spajanja i Supabase postavke (Director). AC-22–AC-24: dokumentacija, backup uputa, bez kritičnih otvorenih grešaka.

## 7. Otvorene odluke
V. `docs/DECISION_LOG.md` (DEC-01…DEC-17).
