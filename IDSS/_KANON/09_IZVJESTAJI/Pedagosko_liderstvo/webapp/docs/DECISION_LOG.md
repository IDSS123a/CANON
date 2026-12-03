# DECISION_LOG — Pedagoško liderstvo (IDSS + IMH)

Izvor odluka: plan od 2. 12. 2026. i odgovor direktora „Slažem se sa svim. Izvrši“ (2. 12. 2026, 21:52). Prihvaćen je moj prijedlog uz svaku odluku. Oznaka **OTVORENO** znači da odgovor još nije dat.

## A. Odluke donesene (prihvaćeni prijedlozi)

| ID | Odluka | Posljedica |
| --- | --- | --- |
| D-01 | Bodovi („IDSS bodovi“) i rangovi iz aplikacija pedagoga i psihologa **se ne preuzimaju**. Koristi se KPI status zeleno/žuto/crveno. | Nema prstenova bodova, rangova ni slavlja pri odobrenju. Mandat, tačka 24: bez rangiranja zaposlenika. |
| D-02 | Rok izvještaja: **do 5. radnog dana narednog mjeseca**, podesivo u administraciji. | Razlikuje se od pedagoga i psihologa („5. u mjesecu, pomjeren na radni dan“). Rok se računa iz tabele neradnih dana. |
| D-03 | Tok: nacrt → podnesen → vraćen na doradu → ponovo podnesen → odobren, uz zaključavanje. Odobren izvještaj je zaključan; otključavanje je kontrolisan postupak s razlogom i tragom. | Preuzima se postojeći tok. Status `READY_FOR_SUBMISSION` je provjera valjanosti, ne spremljeno stanje. |
| D-04 | Početni 3D ekran ostaje isti kao u druge dvije aplikacije (dio potvrđenog dizajna), bez prstenova bodova. | Mandat 16.2 dopušta 3D samo ako je dio potvrđenog dizajna. Nije moguće isključiti dugmetom. |
| D-05 | AI ocjena izvještaja **nije u prvoj verziji**. | Podaci o djeci; besplatni Gemini nivo može koristiti poslani sadržaj. Ne dodaje se ni Edge funkcija. |
| D-06 | Isti Supabase projekat, nova šema `pl`, funkcije `idss_pl_*`; objava istim GitHub Actions tokom na adresi `…/CANON/Pedagosko_liderstvo/`. Oporavak: redovni izvoz baze uz probno vraćanje. | Automatske kopije zavise od Supabase plana (NEPOTVRĐENO). |
| D-07 | Račun za Aminu: adresa e-pošte se **ne unosi** dok je direktor ne potvrdi. | Skripta za profile ostaje sa čuvarom mjesta. |
| D-08 | Nazivi u kodu i bazi su bosanski, kao u postojećim aplikacijama. Tehnička dokumentacija ovog projekta je na bosanskom. | Mandat dopušta odstupanje ako CANON nalaže drugačije; postojeća praksa je bosanski. |
| D-09 | Službeni predlošci i IMH memorandum: **OTVORENO** (vidi O-13). | Do odgovora štampa za IMH koristi isto zaglavlje kao IDSS uz oznaku ustanove. |

## B. Registar otvorenih pitanja iz mandata (poglavlje 23)

| # | Pitanje | Stanje |
| --- | --- | --- |
| O-01 | URL-ovi i repozitoriji | Potvrđeno (M01) |
| O-02 | Autoritativne verzije | Potvrđeno: `index.html` u repozitoriju; stvarna baza pedagoga NEPOTVRĐENA |
| O-03 | Stvarna arhitektura | Potvrđeno: Supabase + GitHub Pages; postavke projekta NEPOTVRĐENE |
| O-04 | Račun za Aminu | OTVORENO (D-07) |
| O-05 | Pristup uprave | Prihvaćeno: izvještaji, KPI, rizici i odluke; bez povjerljivih bilješki |
| O-06 | Formalno odobravanje | Odlučeno (D-03) |
| O-07 | Statusi i vraćanje | Odlučeno (D-03) |
| O-08 | Izvor kalendara praznika | Prihvaćeno: tabela neradnih dana; uprava potvrđuje svake godine; unosi se prije prvog roka |
| O-09 | Obavezni i informativni KPI | Prihvaćeno: svi iz mandata 6.3 i 6.4 obavezni; jednokratni i neprekidni su posebna vrsta (M02, odjeljak 5) |
| O-10 | Obračun ukupnog procenta | Prihvaćeno (M02, odjeljak 5) |
| O-11 | Šta vidi uprava | Isto kao O-05 |
| O-12 | Prilozi | Prihvaćeno: bez priloga u prvoj verziji; samo referenca na dokument u institucionalnom repozitoriju |
| O-13 | Službeni predlošci i IMH memorandum | OTVORENO. U CANON-u nema IMH memoranduma; pravilo izbora memoranduma (`90_TEMPLATES/_PRAVILO_MEMORANDUMA.md`) ne spominje IMH i zabranjuje četvrti memorandum bez potvrde |
| O-14 | Rokovi čuvanja i arhiviranja | OTVORENO. Do odluke se ništa ne briše |
| O-15 | Vlasnik aplikacije, podataka i okruženja | OTVORENO |
| O-16 | Datum početka mandata i pregledi 30/90/180 dana | OTVORENO. Unosi uprava; aplikacija ih ne računa sama |
| O-17 | Raspored 20 h IMH + 20 h IDSS | Prihvaćeno: ne koristi se za obračun dok nije potvrđen; podesiv i verzioniran |
| O-18 | Ugovorni status funkcije | Izvan aplikacije; ne zaključuje se |

## C. Nova pitanja iz audita (M01)

| ID | Pitanje | Prijedlog |
| --- | --- | --- |
| N-01 | Upute za pedagoga u CANON-u (`00_START_HERE`, `01`, `02`) i dalje kažu „Google Sheets + Apps Script, bez Supabase“. Stvarna aplikacija koristi Supabase, a prijedlog izmjene (`docs/CANON_PRIJEDLOG_IZMJENA.md`) nije primijenjen. | Direktor odobrava izmjenu tih uputa; ovaj projekat ih ne mijenja (mandat, tačka 24). |
| N-02 | Dokumenti „Commander v1.6.2“ na koje upućuju upute pedagoga nisu u repozitoriju CANON. | Poslati ih ili potvrditi da se ne primjenjuju na ovaj projekat. |
| N-03 | QP_04 (neusaglašenosti i korektivne mjere) postoji u QMS-u. Registar preporuka i korektivnih mjera iz mandata ga treba uskladiti. | Pregledati QP_04 u M02 i uskladiti nazive i statuse. |
| N-04 | O IMH-u nema materijala u CANON-u (nema programa, opisa poslova ni predložaka). | Poslati dokumente ili potvrditi da se IMH pokazatelji oslanjaju samo na mandat. |
| N-05 | Upute pedagoga zabranjuju vanjske fontove, a postojeće aplikacije traže Nunito Sans s Googlea (zaštitna politika ga blokira, pa se prikazuje sistemski font). | Ugraditi font u datoteku (bez vanjskog poziva). Odluka prije M05. |

## D. Potvrde direktora (3. 12. 2026.)

M01–M04 su **prihvaćeni**. Uslov direktora: aplikacija mora biti vizuelno identična aplikacijama pedagoga i psihologa, uključujući vrhunsku 3D grafiku (AAA igrački elementi), prilagođenu namjeni Pedagoško liderstvo. D-02 do D-09 važe kao kod pedagoga i psihologa, prilagođeno ovoj aplikaciji.

| ID | Potvrđeno | Napomena |
| --- | --- | --- |
| D-01 | Da, bez bodova i rangova; 3D izgled identičan | Prstenovi bodova zamijenjeni KPI statusom i napretkom izvještaja. Mandat, tačka 24 |
| D-02 | Rok kao kod pedagoga i psihologa: 5. u narednom mjesecu, pomjeren na prvi radni dan; podesivo | Odstupa od mandata (5. radni dan); direktor je potvrdio |
| D-03 | Isti tok kao kod pedagoga i psihologa | |
| D-04 | Isti 3D početni ekran, bez prstenova bodova | |
| D-05 | Bez AI ocjene u prvoj verziji | Direktor potvrdio; dodaje se naknadno uz posebnu odluku |
| D-06 | Isti Supabase projekat, šema `pl`, isti tok objave | |
| D-07 | Račun za Aminu tek kad direktor potvrdi e-poštu | |
| D-08 | Bosanski nazivi i dokumentacija | |
| D-09 | Kao kod pedagoga i psihologa; IMH memorandum i dalje OTVORENO (O-13) | |

Preostala otvorena pitanja ne blokiraju iteraciju I1: O-04, O-13 do O-16, N-01 do N-05.
