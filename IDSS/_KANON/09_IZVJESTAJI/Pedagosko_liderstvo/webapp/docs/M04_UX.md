# M04 — UI/UX specifikacija

Verzija: 0.1 (prijedlog za prihvatanje) · Datum: 2. 12. 2026. · Izgled: isti kao aplikacije pedagoga i psihologa (mandat 2.2, 16.2). Ne uvodi se nova paleta ni nova paradigma.

## 1. Izgled preuzet bez izmjene

- **Paleta:** #000000, #08ABE6, #E8262C, #035EA1, #FFCB29. Crvena, žuta i zelena za KPI status koriste postojeće tonove iz izgleda; boja se uvijek prati tekstom („Zeleno 85%“).
- **Raspored:** zaglavlje s naslovom u sredini, ime i uloga prijavljenog korisnika, dugme „Odjava“; kartice, tabele, modali i poruke kao u postojećim aplikacijama; širina od ruba do ruba na računaru.
- **Prijava:** samo e-pošta, lozinka i „Prijavi se“, naslov „IDSS Pedagoško liderstvo“.
- **Početni ekran:** isti 3D ekran s portretom i sa slikom koju direktor odobri (D-04), bez prstenova bodova. Nema dugmeta za isključivanje animacije.
- **Štampa:** memorandum, bez bodova i tehničkih oznaka (O-13 za IMH).
- **Font:** postojeće aplikacije traže Nunito Sans s Googlea, ali ga zaštitna politika preglednika blokira. Upute pedagoga zabranjuju vanjske fontove. Prijedlog (N-05): font ugraditi u datoteku, bez vanjskog poziva.
- **Jezik:** bosanski, neutralan institucionalni ton; bez prvog lica i ukrasnih fraza (2.4).

## 2. Mapa navigacije po ulozi

| Ekran (mandat 18) | Autor | Direktor | Admin | Sadržaj |
| --- | --- | --- | --- | --- |
| Prijava | ✔ | ✔ | ✔ | Prijava |
| Početna | ✔ | ✔ (pregled uprave) | — | Mjesec, status izvještaja, planirano i realizovano po ustanovi, KPI, otvorene mjere, rokovi, upozorenja |
| Dnevnik i unos aktivnosti | ✔ | — | — | Brzi unos, lista, pomjeranje termina |
| Mjesečni izvještaj | ✔ | čitanje | — | Obrazac A–N po koracima, provjera, predaja |
| IDSS pregled | ✔ | ✔ | — | Aktivnosti, KPI i prioriteti IDSS-a |
| IMH pregled | ✔ | ✔ | — | Isto za IMH |
| Harmonizacija | ✔ | ✔ | — | 15 tema: činjenica → značenje → potreba → mjera → odgovornost → rok → provjera |
| Mentorstvo | ✔ | agregati | — | Dvije osobe zasebno; sesije, opažanja, ciljevi |
| Radionice | ✔ | ✔ | — | Plan, realizacija, evaluacija |
| Potencijali | ✔ | agregati | — | Planovi i pregledi pod šifrom |
| Tranzicije | ✔ | ✔ | — | Tri procesa kao tri kartice |
| Preporuke i mjere | ✔ | ✔ (odluke) | — | Registar, statusi, dokaz zatvaranja |
| Rizici | ✔ | ✔ | — | Registar i hitna oznaka |
| Kalendar | ✔ | čitanje | — | Sedmični i mjesečni pregled, rokovi |
| Arhiva | ✔ | ✔ | ✔ | Prethodni izvještaji, poređenje mjeseci |
| Pregled uprave | — | ✔ | — | Izvještaji, KPI, odluke, rizici, trendovi |
| Administracija | — | — | ✔ | Korisnici, periodi, KPI definicije, postavke, neradni dani |

Meni prikazuje samo ono što uloga smije, ali stvarnu zaštitu daje server (M03).

## 3. Skice ključnih ekrana

**Početna (autor)**
```
[ Zaglavlje: IDSS Pedagoško liderstvo · Ime · Uloga · Odjava ]
Mjesec: Oktobar 2026 · školska godina 2026/27 · Izvještaj: NACRT · Rok: 05. 11.
+--------------- IDSS ---------------+   +--------------- IMH ---------------+
| Planirano 12 · Realizovano 7        |   | Planirano 10 · Realizovano 6      |
| KPI: 5 zeleno · 2 žuto · 1 crveno   |   | KPI: 6 zeleno · 1 žuto            |
+-------------------------------------+   +-----------------------------------+
[ Hitna oznaka ]  Upozorenje: dnevnik za IMH nije potvrđen
Otvorene mjere: 4 (1 zakašnjela) · Ističe rok: 2 · Čeka odluku uprave: 1
Naredno: Radionica 12. 11. · Pregled 30 dana 20. 11. · Tranzicija: posjeta
```

**Unos aktivnosti (brzi unos, tri polja prije „Spremi“)**
```
Ustanova [IDSS|IMH]  Vrsta [opažanje ▾]  Datum [..]  Status [planirano|realizovano]
Polja prema vrsti (npr. mentorirana osoba, tema, razvojni cilj, dogovoreni korak)
Ako nije izvedeno: razlog i novi termin. Napomena (do 300 znakova, bez imena)
```

**Mjesečni izvještaj:** koraci A, B, C, D, E … N u lijevoj koloni (na telefonu padajući izbor). Svaki korak pokazuje šta je obavezno i šta je izračunato iz evidencije (zaključano, s oznakom „iz dnevnika“). Posljednji korak je provjera s popisom nedostataka i dugmetom „Predaj“.

**KPI pregled:** tabela po ustanovi: kod, naziv, cilj, ostvareno, status (boja i tekst), obrazloženje odstupanja, mjera. Iznad tabele crveni okvir „Kritični izuzetak“ ako postoji propust u zaštiti, nezavisno od ukupnog procenta. Nedostajući podaci su „Nije uneseno“, a `N/A` ima razlog.

**Pregled uprave:** izvještaji po mjesecima, KPI IDSS i IMH, otvorene mjere i odluke, rizici, trend kroz mjesece. Povjerljivih bilješki nema.

## 4. Komponente

Preuzeto iz psihologa: kartica, tabela s filterom, modal za potvrdu, polje s brojačem znakova, obavijest o spremanju, upozorenje o nespremljenim izmjenama, oznaka statusa, stranica „Kako se računa“. Novo: popis aktivnosti s filterom po ustanovi, vrsti i statusu; kalendar (mjesec i sedmica); brojčana kartica s oznakom statusa; kartica tranzicije; okvir hitne oznake.

## 5. Stanja

| Stanje | Ponašanje |
| --- | --- |
| Učitavanje | Okvir ekrana s oznakom „Učitavanje“, bez lažnih brojeva |
| Prazno | Poruka šta treba unijeti i dugme za unos; nikad nula umjesto praznog |
| Greška | Razumljiva poruka i opcija ponovnog pokušaja; unos se čuva |
| Sukob izmjena | Prikaz aktuelne verzije i izbor dalje |
| Bez veze | Poruka „Nema veze sa serverom“; unos ostaje u pregledniku i ponovo se šalje |
| Zaključan period | Samo čitanje; objašnjenje i put za otključavanje (direktor) |

## 6. Responzivnost i pristupačnost

Računar i laptop su primarni. Telefon: jedna kolona, meni u padajućem izborniku, tabele se prelamaju u kartice, dugme „Brzi unos“ uvijek dostupno. Tastaturna navigacija, vidljiv fokus, oznake polja povezane s poljima, kontrast prema postojećem izgledu, bez značenja samo preko boje.

## 7. Provjera usklađenosti s postojećim aplikacijama

Prije implementacije svakog ekrana uporedit ću ga sa odgovarajućim ekranom pedagoga ili psihologa (snimci ekrana u M07). Odstupanja se bilježe s razlogom, koristi, rizikom i uticajem na održavanje.
