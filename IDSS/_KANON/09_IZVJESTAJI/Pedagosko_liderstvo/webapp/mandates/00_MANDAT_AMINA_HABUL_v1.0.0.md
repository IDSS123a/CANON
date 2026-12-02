# ACA MANDATE — AMINA HABUL PEDAGOŠKO LIDERSTVO
## Web aplikacija za mjesečno izvještavanje, praćenje pedagoškog statusa i koordinaciju IDSS-a i IMH-a

**Verzija dokumenta:** 1.0.0  
**Status:** CANONICAL TASK MANDATE — spremno za ACA audit i razradu  
**Primarni korisnik:** Amina Habul  
**Institucionalni obuhvat:** Internationale Deutsche Schule Sarajevo (IDSS) i International Montessori House (IMH)  
**Vrsta sistema:** Interna web aplikacija za pedagoško liderstvo i mjesečno izvještavanje  
**Jezik korisničkog interfejsa:** Bosanski jezik  
**Jezik izvornog koda i tehničke dokumentacije:** Engleski, osim ako postojeći CANON projekta nalaže drugačije  
**Način rada:** Audit prije izmjene; bez pretpostavki; bez uklanjanja postojećih funkcionalnosti; bez implementacije prije prihvatanja specifikacije i plana.

---

# 0. OBAVEZUJUĆA UPUTA ACA

ACA treba razviti internu web aplikaciju za Aminu Habul, nositeljicu funkcije pedagoškog liderstva za IDSS i IMH. Aplikacija služi za kontinuirano evidentiranje rada, mjesečno izvještavanje, praćenje ukupnog pedagoškog statusa obje ustanove, koordinaciju aktivnosti, praćenje preporuka i korektivnih mjera te dokumentovanje razvoja kvaliteta.

Aplikacija se mora oblikovno i funkcionalno osloniti na postojeće web aplikacije IDSS-a za školskog pedagoga i školskog psihologa, koje su u upotrebi. Te aplikacije predstavljaju referentni institucionalni obrazac. **Ne praviti novu vizuelnu paradigmu i ne izmišljati zaseban sistem rada.** Prije bilo kakvog dizajna ili programiranja ACA mora pregledati stvarne, trenutno korištene aplikacije, njihove repozitorije, produkcijske verzije, obrasce, navigaciju, komponente, način pohrane, autentifikaciju, prava pristupa, izvještaje i proces objave.

Ovaj mandat definiše poslovne potrebe i minimalno očekivano ponašanje aplikacije. On **ne daje ACA dozvolu da nagađa tehničku arhitekturu**. Tehnologija, hosting, autentifikacija, baza podataka, način integracije i način objave moraju se utvrditi auditom postojećih aplikacija i važećim institucionalnim CANON-om. Ako se izvori međusobno razlikuju, ACA mora prikazati razliku i tražiti odluku prije izmjene.

**Zadatak nije izrada prototipa ili klikabilne simulacije.** Cilj je funkcionalna, sigurna, produkcijski upotrebljiva aplikacija s trajnom pohranom podataka, stvarnom autentifikacijom, serverskom autorizacijom, provjerom integriteta, historijom i mogućnošću izvoza izvještaja.

## 0.1. Redoslijed rada — obavezni kontrolni prolazi

1. **M01 — Audit postojećeg stanja:** pregledati oba postojeća web rješenja, repozitorije, produkcijske adrese, relevantne institucionalne dokumente i raspoložive tehničke upute.
2. **M02 — Zahtjevi i kriteriji prihvatanja:** izraditi konačnu funkcionalnu specifikaciju, korisničke tokove, KPI katalog, pravila izvještavanja i listu neriješenih odluka.
3. **M03 — Arhitektura i model podataka:** definisati arhitekturu, sigurnost, autorizaciju, pohranu, API, audit trag, migracije i izvoz.
4. **M04 — UI/UX specifikacija:** izraditi strukturu ekrana i potvrditi da vizuelni jezik odgovara postojećim aplikacijama.
5. **M05 — Implementacija:** tek nakon prihvatanja M01–M04.
6. **M06 — QA i sigurnosna provjera:** testirati poslovnu logiku, prava pristupa, privatnost, konkurentne izmjene, izvještaje i oporavak.
7. **M07 — Produkcijska objava i primopredaja:** objaviti, dokumentovati, obučiti korisnike i predati administrativne upute.

Ne preskakati kontrolne prolaze. Ne započinjati implementaciju na osnovu pretpostavki.

---

# 1. KONTEKST I SVRHA

## 1.1. Institucionalni kontekst

Aplikacija podržava pedagoško liderstvo u dvije povezane, ali metodološki različite ustanove:

- **IDSS:** osnovna škola, razredi I–IX.
- **IMH:** predškolska ustanova koja primjenjuje Montessori pristup.

Funkcija pedagoškog liderstva povezuje praćenje pedagoškog kvaliteta, stručnu podršku zaposlenima, mentorstvo postojećih pedagoga, preventivni rad, saradnju s roditeljima, razvoj potencijala djece/učenika, tranzicije i institucionalno unapređenje.

Aplikacija mora omogućiti zajednički pregled kvaliteta, ali ne smije izjednačiti metodologiju rada IDSS-a i IMH-a. Zajednički standardi odnose se na dostojanstvo djeteta, sigurnost, etiku, individualizaciju, inkluziju, prevenciju, saradnju s roditeljima, razvoj potencijala i kvalitet tranzicija. Konkretne pedagoške metode ostaju prilagođene identitetu i programu svake ustanove.

## 1.2. Svrha aplikacije

Aplikacija treba omogućiti da se na jednom mjestu:

- evidentiraju aktivnosti Amina Habul u IDSS-u i IMH-u;
- planiraju i prate mjesečni ciljevi i prioriteti;
- prate pokazatelji rada za svaku ustanovu odvojeno;
- procjenjuje ukupni pedagoški status obje ustanove;
- prati harmonizacija zajedničkih pedagoških principa;
- dokumentuje mentorstvo pedagoginje Adnane Agić i pedagoginje Amine Hrustemović;
- prati realizacija radionica za stručne radnike, roditelje i učenike/djecu, prema primjenjivosti;
- prati rad na razvoju potencijala i darovitosti;
- planiraju i prate tri odvojena tranzicijska procesa;
- evidentiraju preporuke, rizici, odluke, odgovorne osobe i rokovi;
- generiše kvalitetan mjesečni izvještaj za upravu;
- čuva historija izvještaja, odluka i aktivnosti radi poređenja kroz vrijeme.

Aplikacija nije sistem za vođenje psiholoških dosjea, medicinske dokumentacije ili detaljnih individualnih dosjea djece/učenika. Nije zamjena za školski dnevnik, EMIS, službenu pedagošku dokumentaciju ili druge postojeće institucionalne sisteme.

## 1.3. Primarni rezultat

Primarni rezultat nije broj unesenih aktivnosti. Primarni rezultat je pregledan, dokaziv i upotrebljiv uvid u to:

1. šta je planirano;
2. šta je realizovano;
3. kakav je kvalitet i učinak realizovanog;
4. šta je uočeno u IDSS-u;
5. šta je uočeno u IMH-u;
6. šta je zajedničko, a šta specifično za svaku ustanovu;
7. šta zahtijeva korekciju ili odluku;
8. ko je odgovoran i do kada;
9. šta se prenosi u naredni mjesec.

---

# 2. OBAVEZUJUĆI PRINCIPI

## 2.1. Audit prije izmjene

ACA mora pregledati postojeće aplikacije i njihovu stvarnu produkcijsku implementaciju. Ne zaključivati da je određeni prototip produkcijski sistem samo zato što postoji u repozitoriju. Ne zaključivati da je produkcijska aplikacija jednaka najnovijem lokalnom prototipu.

Za svaku postojeću aplikaciju utvrditi:
- produkcijsku adresu i status;
- repozitorij i aktivnu granu;
- stvarne ulazne datoteke i zavisnosti;
- arhitekturu frontenda i backenda;
- autentifikaciju i autorizaciju;
- bazu podataka ili drugi izvor pohrane;
- strukturu podataka i historiju;
- glavne ekrane i navigaciju;
- obrasce i tokove rada;
- generisanje i izvoz izvještaja;
- način objave i povratka na prethodnu verziju;
- postojeće poznate greške i ograničenja.

Sve što nije potvrđeno označiti kao **NEPOTVRĐENO**. Ne izmišljati URL-ove, nazive repozitorija, ID-jeve baza, korisničke račune ili tehničke postavke.

## 2.2. Očuvanje postojećeg institucionalnog obrasca

Novi sistem treba koristiti postojeći IDSS obrazac:
- dosljedna navigacija i struktura aplikacije;
- poznat način prijave i odjave;
- postojeći institucionalni vizuelni identitet;
- dosljedni obrasci, tabele, filteri, statusi i poruke;
- postojeći način izvoza/štampe gdje je funkcionalan;
- postojeće konvencije pristupačnosti i responzivnosti.

Ne kopirati greške ili zastarjele obrasce. Ako se predlaže odstupanje, navesti razlog, korist, rizik i uticaj na održavanje. Ne mijenjati druge aplikacije u okviru ovog zadatka.

## 2.3. Dokazivost i istinitost podataka

- Ne prikazivati planiranu aktivnost kao realizovanu.
- Ne izračunavati KPI iz nepotpunih ili neprovjerenih podataka bez jasne oznake.
- Svaki izvedeni pokazatelj mora imati dokumentovanu formulu.
- Svaki zaključak mora biti odvojen od opažene činjenice.
- Nedostajući podatak prikazati kao „Nije uneseno“ ili „Nije dostupno“, a ne kao nulu.
- Ne prikazivati nulu kada podatak nije poznat.
- Ne izmišljati rezultate, prisustvo, broj slučajeva ili procjene.
- Izvještaj mora omogućiti provjeru izvora podataka i načina izračuna.

## 2.4. Neutralan institucionalni jezik

Korisnički interfejs, izvještaji i automatski generisani tekst moraju biti profesionalni, jasni i neutralni. Bez prvog lica, ličnih poruka, retoričkih ukrasa, marketinškog tona ili formulacija poput „direktorski princip“. Aplikacija je institucionalni alat, a ne lični dnevnik.

## 2.5. Sigurnost i privatnost djece

Primjenjivati načela:
- najmanji potreban obim podataka;
- pristup prema ulozi i svrsi;
- serverska provjera svakog čitanja i upisa;
- audit trag za osjetljive radnje;
- sigurno čuvanje i prenos podataka;
- izbjegavanje slobodnog unosa osjetljivih detalja;
- agregiranje i anonimizacija gdje individualni identitet nije potreban;
- definisana pravila čuvanja, arhiviranja i brisanja u skladu s važećim propisima i institucionalnim pravilima.

Aplikacija ne smije automatski donositi psihološke, dijagnostičke ili kliničke zaključke. Ne smije dodjeljivati etikete djeci na osnovu pojedinačnih opažanja ili zbirnih pokazatelja.

---

# 3. KORISNICI, ULOGE I PRAVA PRISTUPA

## 3.1. Predložene uloge

Konačne uloge i identiteti moraju biti potvrđeni auditom postojećeg sistema i odlukom ovlaštene osobe.

| Uloga | Predloženi pristup |
|---|---|
| Amina Habul — Pedagoško liderstvo | Unos i uređivanje vlastitih radnih evidencija, planova, KPI podataka, mentorskih aktivnosti, tranzicija, radionica, rizika, preporuka i mjesečnih izvještaja. Pregled historije. |
| Direktor / ovlaštena uprava | Pregled izvještaja i pokazatelja, komentarisanje, vraćanje na doradu, prihvatanje/odobravanje ako je taj model formalno potvrđen, pregled rizika i odluka. |
| Ovlašteni administrator aplikacije | Tehnička administracija korisnika i konfiguracije u okviru odobrenih prava; bez automatskog prava na čitanje osjetljivih sadržaja. |
| Drugi korisnici | Nema pristupa po zadanim postavkama. Svaki dodatni pristup mora biti opravdan, odobren i ograničen. |

## 3.2. Pravila autorizacije

- Ne oslanjati se na skrivanje dugmadi ili menija u pregledniku.
- Svaki API poziv mora provjeriti identitet, ulogu i pravo pristupa na serverskoj strani.
- Korisnik ne smije moći promijeniti identitet, ustanovu ili period u zahtjevu i time dobiti neovlašten pristup.
- Amina može imati pristup operativnim podacima obje ustanove u obimu potrebnom za funkciju.
- Uprava treba dobiti institucionalni pregled, ali ne automatski puni pristup povjerljivim bilješkama.
- Pristup individualnim podacima mora biti posebno opravdan i evidentiran.
- Svi administratorski i privilegovani pristupi moraju biti evidentirani.

## 3.3. Identiteti

Ne unositi e-mail adrese ili naloge na osnovu pretpostavki. ACA treba utvrditi postojeći model prijave, provjeriti stvarne identitete u institucionalnom okruženju i pripremiti listu naloga za potvrdu. Lozinke se nikada ne smiju zapisivati u kod, konfiguracijske datoteke repozitorija ili izvještaje.

---

# 4. INFORMACIJSKA ARHITEKTURA I NAVIGACIJA

Predložena navigacija, koju ACA treba uskladiti s postojećim aplikacijama:

1. **Početna / Pregled**
2. **Mjesečni izvještaj**
3. **IDSS**
4. **IMH**
5. **Ukupni pedagoški status i harmonizacija**
6. **Mentorstvo**
7. **Radionice i profesionalni razvoj**
8. **Razvoj potencijala**
9. **Tranzicije**
10. **Preporuke i korektivne mjere**
11. **Plan rada i kalendar**
12. **Arhiva izvještaja**
13. **Postavke / Administracija** — samo ovlaštenim korisnicima.

Navigacija ne treba prikazivati sve stavke svakom korisniku. Amina treba imati radni pregled koji omogućava brz unos i pregled obaveza. Uprava treba imati pregled izvještaja, rizika, odluka i trendova bez nepotrebnog operativnog detalja.

## 4.1. Početna kontrolna ploča

Početni ekran treba prikazati:
- aktivni mjesec i školsku godinu;
- status mjesečnog izvještaja;
- planirane i realizovane aktivnosti za IDSS;
- planirane i realizovane aktivnosti za IMH;
- najvažnije KPI pokazatelje;
- otvorene preporuke i korektivne mjere;
- zadatke kojima ističe rok;
- prioritetne i hitne stavke;
- naredne radionice i tranzicijske aktivnosti;
- stanje mentorstva;
- stanje ukupnog pedagoškog statusa;
- upozorenja o nedostajućim podacima.

Ne zatrpavati početnu ploču detaljima pojedinačnih slučajeva. Za detalje koristiti odgovarajuće, ovlaštene module.

---

# 5. GLAVNI RADNI TOK — MJESEČNO IZVJEŠTAVANJE

## 5.1. Period izvještavanja

Izvještavanje se vodi po kalendarskim mjesecima i školskoj godini. Sistem mora podržati:
- izbor školske godine;
- izbor mjeseca;
- zasebne podatke za IDSS i IMH;
- objedinjeni izvještaj;
- arhivu prethodnih mjeseci;
- poređenje mjesec-na-mjesec;
- poređenje s planom i prethodnim periodom.

Rok za predaju mjesečnog izvještaja: **do 5. radnog dana narednog mjeseca**, osim ako ovlaštena uprava ne potvrdi drugačiji rok. Sistem mora omogućiti konfiguraciju roka i kalendara neradnih dana; ne smije tvrdo kodirati pretpostavljeni kalendar praznika.

## 5.2. Predloženi statusi izvještaja

Sljedeći statusi su prijedlog za potvrdu u M02, a ne već potvrđena institucionalna procedura:

- `DRAFT` — nacrt u radu;
- `READY_FOR_SUBMISSION` — obavezna polja i provjere završeni;
- `SUBMITTED` — predat izvještaj;
- `RETURNED_FOR_CORRECTION` — vraćen na doradu;
- `RESUBMITTED` — ponovo predat nakon dorade;
- `APPROVED` — odobren, ako se potvrdi formalni model odobravanja;
- `LOCKED` — zaključen period, uz kontrolisani postupak izmjene.

ACA mora prikazati predloženi tok i zatražiti formalnu potvrdu. Ne implementirati konačni model odobravanja bez odluke.

## 5.3. Obavezna struktura mjesečnog izvještaja

Mjesečni izvještaj mora sadržavati sljedeće cjeline.

### A. Osnovni podaci
- izvještajni mjesec;
- školska godina;
- datum kreiranja;
- datum predaje;
- autor;
- status;
- period rada;
- napomena o nepotpunim podacima, ako postoji.

### B. Sažetak mjeseca
- najvažnija realizovana postignuća;
- ključna zapažanja;
- najvažniji problemi i rizici;
- promjene u odnosu na prethodni mjesec;
- odluke ili podrška potrebna od uprave;
- prioriteti za naredni mjesec.

Sažetak treba biti kratak, analitičan i zasnovan na evidencijama. Aplikacija može ponuditi nacrt sažetka na osnovu unesenih podataka, ali ga ne smije automatski proglasiti konačnim. Korisnik mora pregledati i potvrditi svaki generisani tekst.

### C. IDSS — mjesečni pregled
- planirani prioriteti;
- realizovane pedagoške aktivnosti;
- posjete/opažanja nastave;
- konsultacije s nastavnicima;
- individualna i grupna podrška učenicima, uz agregiranje;
- preventivne aktivnosti;
- saradnja s roditeljima;
- radionice;
- mentorstvo pedagoginje Adnane Agić;
- razvoj potencijala i obogaćivanje;
- tranzicija predškolska grupa → I razred;
- tranzicija IX razred → srednja škola;
- preporuke i mjere;
- otvoreni rizici;
- stanje realizacije prethodnih dogovora;
- procjena pedagoškog statusa IDSS-a.

### D. IMH — mjesečni pregled
- planirani prioriteti;
- realizovane pedagoške aktivnosti;
- posmatranje odgojno-obrazovnog rada;
- konsultacije s odgajateljima;
- praćenje adaptacije;
- podrška razvoju samostalnosti i socijalnih kompetencija;
- preventivne aktivnosti;
- saradnja s roditeljima;
- radionice;
- mentorstvo pedagoginje Amine Hrustemović;
- razvoj potencijala i obogaćivanje;
- tranzicija IMH → IDSS predškolska grupa;
- preporuke i mjere;
- otvoreni rizici;
- stanje realizacije prethodnih dogovora;
- procjena pedagoškog statusa IMH-a.

### E. Ukupni pedagoški status i harmonizacija IDSS-a i IMH-a

Ovo je obavezna, centralna analitička cjelina. Ne smije se svesti na zbir aktivnosti.

Mora obraditi:
1. trenutno stanje u IDSS-u;
2. trenutno stanje u IMH-u;
3. promjene u odnosu na prethodni mjesec;
4. zajedničke pedagoške principe koji su dosljedno primijenjeni;
5. oblasti u kojima postoji neujednačenost ili potreba za razvojem;
6. specifične potrebe IDSS-a;
7. specifične potrebe IMH-a;
8. kvalitet saradnje između timova;
9. napredak u mentorstvu;
10. napredak u tranzicijskim procesima;
11. napredak u razvoju potencijala;
12. rizike koji mogu uticati na djecu, učenike, zaposlene ili kvalitet rada;
13. mjere unapređenja;
14. odluke i resurse potrebne od uprave;
15. prioritete za naredni mjesec.

Obavezna analitička logika za svaku važnu temu:
- **Činjenica:** šta je utvrđeno i na osnovu kojeg dokaza;
- **Značenje:** šta činjenica govori o pedagoškom statusu;
- **Potreba:** šta treba unaprijediti ili zaštititi;
- **Mjera:** šta će se uraditi;
- **Odgovornost:** ko vodi realizaciju;
- **Rok:** do kada;
- **Provjera:** kako će se utvrditi učinak.

### F. Mentorstvo i razvoj stručnih saradnika
- rad s Adnanom Agić (IDSS);
- rad s Aminom Hrustemović (IMH);
- održane individualne mentorsko-razvojne sesije;
- opažanja rada;
- teme konsultacija;
- dogovoreni razvojni ciljevi;
- realizacija dogovorenih koraka;
- napredak i preostale potrebe;
- naredni koraci.

Mentorstvo je razvojno i podržavajuće, a ne disciplinski ili kazneni mehanizam. Evidencija treba sadržavati profesionalne ciljeve i dogovorene korake, ne nepotrebne lične procjene.

### G. Radionice i profesionalni razvoj
Za svaku radionicu evidentirati:
- naziv i temu;
- ustanovu;
- ciljnu grupu;
- datum;
- voditelja;
- cilj i očekivani ishod;
- broj planiranih učesnika;
- broj prisutnih, ako je relevantno;
- korištene materijale;
- zaključke;
- procjenu korisnosti;
- dogovorenu primjenu u praksi;
- datum naknadne provjere.

Stručni radnici imaju prioritet u godišnjem programu. Roditeljske i učeničke/dječije radionice planiraju se tokom godine prema potrebama i kalendaru.

### H. Razvoj potencijala i darovitosti
- uočena područja snaga/interesa;
- izvor opažanja;
- dogovorene aktivnosti obogaćivanja;
- odgovorna osoba;
- period praćenja;
- pregled nakon 4–8 sedmica;
- zapaženi razvoj, angažman i dobrobit;
- odluka o nastavku ili prilagođavanju.

Ne uvoditi kvote darovite djece. Ne koristiti etiketu „darovit“ kao automatski zaključak. Evidencija treba podržati razvoj potencijala, a ne rangiranje djece.

### I. Tranzicije
Izvještaj mora odvojeno prikazati:
1. IMH → IDSS predškolska grupa;
2. IDSS predškolska grupa → I razred;
3. IDSS IX razred → srednja škola.

Za svaki proces prikazati plan, realizaciju, naredne korake, odgovorne osobe, rokove, potrebe za podrškom i rizike. Ne miješati tri procesa u jednu opću stavku „tranzicije“.

### J. Roditelji i saradnja
- individualne konsultacije i sastanci, zbirno;
- tematski roditeljski susreti/radionice;
- teme i potrebe;
- dogovoreni koraci;
- praćenje dogovora;
- otvorena pitanja i potrebna podrška;
- bez nepotrebnog unošenja osjetljivih porodičnih detalja.

### K. Prevencija, dobrobit i sigurnost
- preventivne aktivnosti;
- uočeni trendovi i potrebe;
- preduzete mjere;
- status otvorenih mjera;
- potreba za dodatnom podrškom;
- eskalacije prema propisanom institucionalnom postupku.

**Ozbiljna zabrinutost u vezi sa zaštitom djeteta, sigurnošću ili zakonskom usklađenošću ne smije čekati mjesečni izvještaj, KPI obračun ili redovni sastanak.** Aplikacija mora omogućiti hitno označavanje i evidentiranje minimalnih metapodataka o eskalaciji, uz upućivanje na važeći institucionalni protokol. Ne praviti paralelni sistem za vođenje povjerljivog slučaja ako za to već postoji ovlašteni sistem.

### L. Rizici, preporuke i odluke
Za svaku stavku:
- naziv;
- ustanova;
- kategorija;
- opis u mjeri koja je nužna;
- nivo prioriteta;
- dokaz/izvor;
- posljedica ako se ne djeluje;
- preporučena mjera;
- odgovorna osoba;
- rok;
- status;
- datum posljednjeg pregleda;
- potrebna odluka uprave;
- historija promjena.

### M. Plan za naredni mjesec
- prioritet;
- cilj;
- ustanova;
- aktivnost;
- očekivani rezultat;
- odgovorna osoba;
- rok;
- dokaz realizacije;
- veza s KPI-jem ili prethodnom mjerom.

### N. Završna procjena
- opća procjena mjeseca;
- realizacija plana;
- ključni pomaci;
- ključna odstupanja;
- otvoreni rizici;
- odluke potrebne od uprave;
- fokus narednog mjeseca.

---

# 6. KPI KATALOG I PRAVILA IZRAČUNA

## 6.1. Opće pravilo

KPI pokazatelji su sredstvo praćenja kvaliteta i realizacije, a ne zamjena za stručnu procjenu. Aplikacija mora prikazati brojčani rezultat zajedno s dokazom, kontekstom i objašnjenjem odstupanja.

Svaki KPI mora imati:
- jedinstveni kod;
- naziv;
- opis;
- ustanovu ili zajednički obuhvat;
- jedinicu mjere;
- cilj;
- ostvarenu vrijednost;
- formulu;
- izvor podataka;
- status;
- obrazloženje odstupanja;
- korektivnu mjeru;
- odgovornu osobu;
- rok;
- verziju definicije KPI-ja.

Ako KPI nije primjenjiv u određenom mjesecu, označiti `N/A` uz obrazloženje. Ne uključivati ga u nazivnik ukupnog procenta bez izričitog pravila. Ako podaci nedostaju, status je `MISSING_DATA`, a ne nula.

## 6.2. Pragovi ukupne realizacije

Predloženi pragovi za operativne KPI-jeve:

| Status | Ostvarenje | Obavezna reakcija |
|---|---:|---|
| Zeleno | ≥ 80% | Redovno praćenje i održavanje kvaliteta. |
| Žuto | 50–79% | Analiza odstupanja i dokumentovan korektivni plan. |
| Crveno | < 50% | Ozbiljna korektivna mjera i pregled s upravom. |

**Safety & Compliance Override — obavezno pravilo:** ozbiljan propust u zaštiti djece, sigurnosti ili zakonskoj usklađenosti predstavlja direktan neuspjeh relevantnog kriterija i ne može se kompenzirati visokim rezultatom drugih KPI-jeva. Takav događaj zahtijeva neposredno postupanje i odgovarajuću eskalaciju. Ne čeka se mjesečni obračun.

Ukupni procenat ne smije prikriti ozbiljan pojedinačni propust. Aplikacija mora jasno prikazati svaki kritični izuzetak nezavisno od ukupnog rezultata.

## 6.3. Predloženi KPI-jevi za IDSS — 20 sati sedmično

| KPI | Predloženi cilj |
|---|---:|
| Početni plan pedagoškog razvoja s najmanje četiri prioriteta | U prvih 30 dana mandata |
| Opažanja nastave | ≥ 4 mjesečno |
| Konsultacije s nastavnicima | ≥ 4 mjesečno |
| Mentorske sesije s Adnanom Agić | ≥ 4 mjesečno |
| Opažanja rada pedagoginje Adnane Agić | ≥ 2 mjesečno |
| Preventivna aktivnost za učenike | ≥ 1 mjesečno |
| Radionica za stručne radnike | ≥ 1 mjesečno |
| Roditeljska radionica/program | Planirati tokom godine prema godišnjem programu i potrebama |
| Početna procjena prioritetne situacije | U roku do 2 radna dana kada okolnosti to dopuštaju; hitno odmah |
| Dokumentovan status preporuka | ≥ 80% |
| Roditeljske konsultacije realizovane ili pravovremeno ponovo zakazane | ≥ 90% |
| Mjesečni izvještaj | Do 5. radnog dana narednog mjeseca |

Prioritetna područja IDSS-a:
- organizacija razreda i upravljanje razredom;
- pozitivna disciplina;
- motivacija i radne navike;
- odnosi među vršnjacima i prevencija nasilja;
- inkluzija i diferencijacija;
- komunikacija s roditeljima;
- odgovornost i samostalnost učenika;
- rješavanje problema;
- razvoj potencijala;
- tranzicije;
- profesionalna orijentacija učenika IX razreda.

## 6.4. Predloženi KPI-jevi za IMH — 20 sati sedmično

| KPI | Predloženi cilj |
|---|---:|
| Početni plan pedagoškog razvoja s najmanje četiri prioriteta | U prvih 30 dana mandata |
| Opažanja odgojno-obrazovnog rada | ≥ 4 mjesečno |
| Konsultacije s odgajateljima | ≥ 4 mjesečno |
| Mentorske sesije s Aminom Hrustemović | ≥ 4 mjesečno |
| Opažanja rada pedagoginje Amine Hrustemović | ≥ 2 mjesečno |
| Praćenje adaptacije | Kontinuirano |
| Preventivne i razvojne aktivnosti | ≥ 2 mjesečno |
| Radionica za stručne radnike | ≥ 1 mjesečno |
| Roditeljska radionica/program | Planirati tokom godine prema godišnjem programu i potrebama |
| Početna procjena prioritetne situacije | U roku do 2 radna dana kada okolnosti to dopuštaju; hitno odmah |
| Dokumentovan status preporuka | ≥ 80% |
| Roditeljske konsultacije realizovane ili pravovremeno ponovo zakazane | ≥ 90% |
| Mjesečni izvještaj | Do 5. radnog dana narednog mjeseca |

Prioritetna područja IMH-a:
- adaptacija;
- emocionalna regulacija;
- samostalnost;
- socijalne kompetencije;
- podrška pozitivnom ponašanju;
- praćenje razvoja;
- interakcija odgajatelj–dijete;
- partnerstvo s roditeljima;
- razvoj potencijala;
- tranzicija u IDSS predškolsku grupu.

## 6.5. Sedmični fond sati i raspored

Plan polazi od predloženog fonda od 40 sati sedmično:
- 20 sati IMH;
- 20 sati IDSS.

Predloženi raspored:
- ponedjeljak: IMH 8 sati;
- utorak: IDSS 8 sati;
- srijeda: IMH 8 sati;
- četvrtak: IDSS 8 sati;
- petak: IMH 4 sata + IDSS 4 sata.

Ovaj raspored je prijedlog iz plana pedagoškog liderstva i mora se potvrditi prije nego što se koristi za obračun prisustva ili KPI-ja. Aplikacija ne smije sama tretirati predloženi raspored kao ugovornu činjenicu. Raspored treba biti konfigurabilan i verzioniran.

---

# 7. MENTORSTVO

## 7.1. Mentorirane osobe

- **Adnana Agić — pedagoginja IDSS-a.**
- **Amina Hrustemović — pedagoginja IMH-a.**

Amina pruža razvojno mentorstvo i stručnu podršku. Aplikacija ne smije stvarati dojam disciplinskog nadzora ili ocjenjivanja zaposlenih.

## 7.2. Predloženi minimalni ritam

- jedna individualna mentorska sesija sedmično po mentoriranoj osobi;
- najmanje dva strukturirana opažanja mjesečno po mentoriranoj osobi;
- dva puta mjesečno analiza slučaja ili stručna konsultacija;
- mjesečna refleksija ili kratka stručna edukacija;
- kvartalni pregled razvojnih ciljeva.

Konačna primjenjivost i kapacitet provjeravaju se u praksi. Ako aktivnost nije realizovana, unosi se razlog i novi dogovoreni termin, bez automatskog zaključka o neuspjehu.

## 7.3. Evidencija mentorstva

Za svaku sesiju:
- datum i trajanje;
- mentorirana osoba;
- ustanova;
- tema;
- razvojni cilj;
- dogovoreni koraci;
- rok;
- status prethodnih koraka;
- naredni termin.

Za opažanje:
- datum;
- kontekst;
- profesionalni fokus;
- opažene prakse;
- snage;
- mogućnosti unapređenja;
- dogovorena podrška;
- naknadna provjera.

Ne unositi nepotrebne podatke o djeci. Ako se razgovara o konkretnom slučaju, koristiti anonimiziranu oznaku ili referencu prema ovlaštenom sistemu, a ne kopirati povjerljivi dosje.

## 7.4. Razvojni ciklus od šest mjeseci

1. Mjesec 1: početna procjena, dogovor ciljeva i početno stanje.
2. Mjeseci 2–3: intenzivnija podrška, opažanja i povratne informacije.
3. Mjeseci 4–5: veća samostalnost i praćenje primjene.
4. Mjesec 6: evaluacija, portfolio razvoja i naredni ciljevi.

Aplikacija treba podržati pregled 30/90/180 dana, ali ne smije automatski zaključiti da je razvojni cilj ostvaren bez dokumentovanog dokaza i stručne procjene.

---

# 8. RADIONICE I PROFESIONALNI RAZVOJ

## 8.1. Osnovna pravila

- najmanje jedna radionica mjesečno u IDSS-u;
- najmanje jedna radionica mjesečno u IMH-u;
- sadržaj prilagođen kalendaru i potrebama ustanove;
- prioritet su pedagozi, odgajatelji, nastavnici i drugi stručni radnici;
- roditeljske i učeničke/dječije radionice planiraju se kroz godinu, prema potrebama;
- svaka radionica ima cilj, pripremu, materijale, evidenciju i evaluaciju.

## 8.2. Tematski okvir

Predložene teme kroz školsku godinu:
- organizacija razreda, očekivanja i početno praćenje;
- adaptacija, rutine, sigurnost i odnosi;
- motivacija i radne navike;
- samostalnost, izbor i inicijativa;
- pozitivna disciplina i upravljanje razredom;
- pozitivno ponašanje i emocionalna regulacija;
- odnosi među vršnjacima, prevencija i pripadanje;
- socijalni razvoj, sukobi i saradnja;
- refleksija i razvojni ciljevi;
- opažanje i planovi podrške;
- diferencijacija i inkluzija;
- individualizacija;
- potencijali, kreativnost i napredni izazovi;
- adolescencija i dobrobit;
- emocionalni razvoj i partnerstvo s roditeljima;
- profesionalna orijentacija IX razreda;
- tranzicija IMH → IDSS;
- godišnja evaluacija i razvojni planovi.

Kalendar radionica mora biti konfigurabilan. Ne zaključavati temu za određeni mjesec bez potvrde godišnjeg plana.

---

# 9. RAZVOJ POTENCIJALA I DAROVITOSTI

## 9.1. Obuhvat

Praćenje potencijala u obje ustanove može obuhvatiti:
- akademske potencijale;
- jezike;
- matematiku;
- prirodne nauke;
- umjetnost i muziku;
- sport i motoriku;
- kreativnost;
- socijalne i liderske sposobnosti;
- praktične vještine;
- rješavanje problema i originalno mišljenje.

## 9.2. Više izvora informacija

Ne donositi zaključak na osnovu jedne ocjene ili jednog opažanja. Mogući izvori:
- strukturirano opažanje;
- portfolio i radovi;
- doprinos stručnih radnika;
- mišljenje roditelja, kada je primjereno;
- interes i glas djeteta/učenika;
- razvoj kroz vrijeme.

## 9.3. Proces

1. Uočavanje interesa, snaga i obrazaca.
2. Prikupljanje više izvora informacija.
3. Objektivno dokumentovanje.
4. Razgovor o interesima i potrebama.
5. Dogovor plana obogaćivanja.
6. Provedba aktivnosti.
7. Praćenje.
8. Pregled nakon 4–8 sedmica.
9. Prilagođavanje plana.

## 9.4. Pristup po ustanovi

**IDSS:** diferencijacija, napredni i otvoreni zadaci, projekti, samostalan rad, fleksibilno grupisanje, kreativnost, izbor i mentorstvo kada je dostupno.

**IMH:** istraživanje kroz interes, igru, kreativnost, inicijativu, praktične vještine, jezik, umjetnost, muziku i kretanje, u skladu s razvojnim potrebama.

## 9.5. KPI kvaliteta procesa

- protokol za uočavanje i razvoj potencijala uspostavljen do 60. dana;
- stručni radnici upoznati s protokolom;
- evidencija zasnovana na više izvora;
- plan obogaćivanja kada je stručno dogovoren;
- pregled nakon 4–8 sedmica;
- praćenje angažmana, motivacije, dobrobiti i razvoja;
- praćenje pravičnosti i jednakih mogućnosti.

Ne uvoditi kvotu djece koja moraju biti označena kao darovita.

---

# 10. TRI ODVOJENA TRANZICIJSKA PROCESA

## 10.1. IMH → IDSS predškolska grupa

Aplikacija mora omogućiti godišnji plan i mjesečno praćenje:
- koordinacije IMH odgajatelja/pedagoga i IDSS predškolskog tima;
- posjeta i zajedničkih aktivnosti;
- upoznavanja djece s prostorom, zaposlenima i rutinama;
- razvojno primjerenih pripremnih aktivnosti;
- informisanja roditelja;
- uočavanja potreba za dodatnom podrškom;
- prijenosa samo relevantnih informacija uz odgovarajuće ovlaštenje i zaštitu privatnosti;
- praćenja adaptacije nakon prelaska.

Predloženi pokazatelji:
- najmanje tri zajedničke aktivnosti tokom ciklusa kada je izvedivo;
- roditeljski informativni događaj;
- individualni plan podrške kada je potreban;
- praćenje 30 i 60 dana nakon prelaska;
- evaluacija zaposlenih i roditelja.

## 10.2. IDSS predškolska grupa → I razred

Aplikacija treba podržati:
- godišnji plan;
- koordinaciju odgajatelja, pedagoga i učitelja I razreda;
- posjete i upoznavanje prostora;
- najmanje dvije posjete/aktivnosti i dvije zajedničke aktivnosti predškolske grupe i I razreda, gdje je izvedivo;
- praćenje samostalnosti, komunikacije, socijalnih vještina, emocionalne regulacije, pažnje i organizacije;
- uočavanje potreba za dodatnom pripremom i potencijala;
- roditeljski informativni događaj;
- siguran prijenos relevantnih informacija;
- praćenje 30 i 60 dana nakon prelaska.

Spremnost za školu procjenjuje se holistički. Ne smije se svesti na jedan test ili akademski rezultat.

## 10.3. IDSS IX razred → srednja škola

Aplikacija treba podržati:
- samoprocjenu interesa, sposobnosti, snaga, vrijednosti i ciljeva;
- individualne razgovore;
- informisanje o obrazovnim putevima i programima;
- razvoj vještina donošenja odluka;
- provjeru aktuelnih zvaničnih uslova upisa, rokova i potrebne dokumentacije;
- evidentiranje izvora i datuma provjere informacija;
- posjete ili prezentacije srednjih škola kada su dostupne;
- podršku učenicima koji su neodlučni ili imaju dodatne potrebe;
- individualne korake i praćenje rokova;
- roditeljski sastanak/program i konsultacije.

Svi učenici IX razreda obuhvaćeni su programom. Za svakog učenika treba postojati individualni profil interesa i plan narednih koraka u mjeri potrebnoj za profesionalnu orijentaciju. Amina ne bira školu umjesto učenika i ne garantuje prijem.

---

# 11. PREPORUKE, KOREKTIVNE MJERE I PRAĆENJE ODLUKA

Ovo je jedan od ključnih modula. Aktivnost bez praćenja ishoda ne smije se smatrati završenim unapređenjem.

Svaka preporuka ili mjera mora imati:
- jedinstveni ID;
- datum kreiranja;
- ustanovu;
- oblast;
- izvor/činjenicu;
- opis potrebe;
- prioritet;
- predloženu mjeru;
- odgovornu osobu;
- rok;
- status;
- dokaz realizacije;
- rezultat provjere;
- datum zatvaranja;
- historiju izmjena.

Predloženi statusi:
- `OPEN`;
- `IN_PROGRESS`;
- `WAITING_FOR_DECISION`;
- `BLOCKED`;
- `COMPLETED_PENDING_REVIEW`;
- `VERIFIED_CLOSED`;
- `CANCELLED_WITH_REASON`.

Konačne statuse i tok potvrditi u M02. Zatvaranje mjere zahtijeva dokaz ili obrazloženje. Ne zatvarati automatski samo zato što je rok istekao.

## 11.1. Povezivanje mjera s izvještajima

Mjera kreirana u jednom mjesecu mora ostati vidljiva u narednim izvještajima dok se ne zatvori ili formalno obustavi. Izvještaj treba prikazati:
- nove mjere;
- mjere u toku;
- mjere kojima ističe rok;
- zakašnjele mjere;
- mjere koje čekaju odluku uprave;
- zatvorene mjere i dokaz učinka.

---

# 12. PROCJENA I ESKALACIJA RIZIKA

Predložene kategorije:
1. **Rutinsko:** redovno praćenje i podrška.
2. **Prioritetno:** potrebna pravovremena procjena i dogovorena mjera.
3. **Hitno:** neposredno postupanje i obavještavanje nadležnih osoba.
4. **Zaštita djeteta / zakonska usklađenost:** postupa se odmah prema važećem protokolu.

Aplikacija ne smije zamijeniti postojeći protokol zaštite djece. Ne smije nuditi automatski pravni ili stručni zaključak. Mora jasno upozoriti da hitna situacija ne čeka redovni rok.

Za svaki rizik prikazati:
- kategoriju;
- ustanovu;
- datum uočavanja;
- status;
- odgovornu osobu;
- sljedeći korak;
- rok ili oznaku „odmah“;
- vezu na važeći protokol, ako je poznat i potvrđen;
- audit zapis pristupa i izmjena.

Ograničiti slobodan tekst za osjetljive slučajeve. Ako detaljna dokumentacija mora postojati, treba ostati u ovlaštenom sistemu, a ova aplikacija čuva samo minimalnu referencu i status.

---

# 13. PODACI, ENTITETI I PREDLOŽENI MODEL

ACA treba izraditi normalizovan i verzioniran model podataka nakon audita postojećih aplikacija. Sljedeći entiteti su poslovni zahtjev, ne unaprijed zadana fizička struktura baze.

| Entitet | Namjena |
|---|---|
| `Institutions` | IDSS i IMH, identitet i konfiguracija ustanove. |
| `Users` | Korisnici i statusi naloga. |
| `Roles` / `Permissions` | Prava pristupa. |
| `SchoolYears` | Školske godine i statusi. |
| `ReportingPeriods` | Mjeseci izvještavanja, rokovi i statusi. |
| `MonthlyReports` | Glavni zapis izvještaja. |
| `ReportSections` | Sadržaj i status pojedinačnih cjelina. |
| `Activities` | Evidencija realizovanih i planiranih aktivnosti. |
| `KPIDefinitions` | Verzije definicija KPI-ja. |
| `KPIResults` | Cilj, rezultat, izračun i dokaz. |
| `MentoringSessions` | Mentorske sesije. |
| `Observations` | Strukturirana opažanja stručnog rada. |
| `ProfessionalDevelopment` | Radionice i stručno usavršavanje. |
| `TalentDevelopmentPlans` | Planovi razvoja potencijala. |
| `Transitions` | Tranzicijski procesi i aktivnosti. |
| `Recommendations` | Preporuke i korektivne mjere. |
| `Risks` | Rizici i eskalacije s minimalnim podacima. |
| `ParentEngagement` | Evidencija saradnje s roditeljima u agregiranom obliku. |
| `Decisions` | Odluke i zahtjevi za odluku. |
| `Attachments` | Odobreni prilozi i materijali, ako su potrebni. |
| `AuditLog` | Evidencija značajnih aktivnosti i izmjena. |
| `SystemConfig` | Rokovi, kalendar, pragovi i konfiguracija. |

Svaki zapis treba imati stabilni ID, datum kreiranja, autora, datum izmjene, status i vezu s relevantnim periodom. Za važne zapise treba čuvati historiju promjena, a ne samo posljednju vrijednost.

## 13.1. Historija i nepromjenjivost

- Predati izvještaj ne smije biti tiho prepisan.
- Izmjene nakon predaje moraju imati audit trag.
- Ako se izvještaj vraća na doradu, sačuvati prethodnu verziju i komentar.
- Zaključani period ne smije se mijenjati bez kontrolisanog postupka.
- Izmjene KPI definicije ne smiju retroaktivno promijeniti stare izvještaje bez jasne verzije i objašnjenja.
- Brisanje mora biti kontrolisano, opravdano i evidentirano.

## 13.2. Prilozi i dokumenti

Ako se dozvoli prilaganje datoteka:
- ograničiti tip i veličinu datoteke;
- provjeriti sadržaj i sigurnost;
- pohraniti izvan javno dostupnog direktorija;
- kontrolisati pristup serverski;
- evidentirati ko je dodao, pregledao ili preuzeo prilog;
- izbjegavati prilaganje dokumenata koji sadrže više ličnih podataka nego što je potrebno.

---

# 14. IZVJEŠTAJI, IZVOZ I ŠTAMPA

Aplikacija mora omogućiti:

1. pregled izvještaja na ekranu;
2. štampu uredno formatiranog izvještaja;
3. izvoz u PDF;
4. izvoz u DOCX ako je tehnički i institucionalno opravdan i kompatibilan s postojećim obrascem;
5. izvoz KPI pregleda;
6. izvoz registra preporuka i mjera;
7. pregled historije i poređenje perioda.

## 14.1. Struktura finalnog izvještaja

Preporučena struktura dokumenta:
1. naslovna zaglavna cjelina i osnovni podaci;
2. sažetak mjeseca;
3. IDSS pregled;
4. IMH pregled;
5. ukupni pedagoški status i harmonizacija;
6. mentorstvo;
7. radionice i profesionalni razvoj;
8. razvoj potencijala;
9. tranzicije;
10. saradnja s roditeljima;
11. prevencija, dobrobit i sigurnost;
12. rizici, preporuke i odluke;
13. KPI tabela;
14. plan za naredni mjesec;
15. završna procjena.

Izvještaj treba biti profesionalan, čitljiv, neutralan i spreman za institucionalnu upotrebu. Ne uključivati tehničke ID-jeve, interne sistemske poruke ili osjetljive podatke koji nisu potrebni primaocu.

## 14.2. Vizualizacije

Koristiti samo vizualizacije koje pomažu donošenju odluka:
- planirano naspram realizovanog;
- KPI status IDSS/IMH;
- trend kroz mjesece;
- otvorene i zatvorene mjere;
- raspodjela aktivnosti po oblastima;
- status tranzicijskih aktivnosti.

Svaki grafikon mora prikazati period, jedinicu mjere i izvor podataka. Ne koristiti grafikone za male uzorke ili nepotpune podatke ako bi mogli dovesti do pogrešnog zaključka. Ne prikazivati rangiranje djece ili zaposlenih.

---

# 15. KALENDAR I PLANIRANJE

Aplikacija treba imati mjesečni i sedmični pregled:
- planiranih aktivnosti;
- mentorskih sesija;
- opažanja;
- radionica;
- roditeljskih programa;
- tranzicijskih aktivnosti;
- rokova preporuka;
- rokova izvještavanja;
- formalnih pregleda 30/90/180 dana.

Kalendar treba podržati pomjeranje termina uz očuvanje historije promjena. Ne smije automatski označiti aktivnost realizovanom samo zato što je datum prošao.

## 15.1. Šestomjesečni pilot

Plan pedagoškog liderstva predviđa šestomjesečni pilot i formalne preglede:
- 30. dan;
- 90. dan;
- 180. dan.

Aplikacija treba podržati evidenciju ovih pregleda:
- datum;
- obuhvat;
- procjena realizacije;
- ostvareni rezultati;
- problemi i ograničenja;
- korekcije;
- odluke;
- naredni ciljevi.

Datum početka mandata i stvarni datumi pregleda moraju se konfigurirati. Ne računati ih od proizvoljnog datuma.

---

# 16. UX I VIZUELNI ZAHTJEVI

## 16.1. Osnovni cilj

Aplikacija treba biti profesionalna, brza i jednostavna za svakodnevni unos. Korisnik treba moći evidentirati aktivnost bez prolaska kroz veliki broj nepotrebnih koraka.

## 16.2. Dizajn

- Pratiti vizuelni identitet i dizajn postojeće aplikacije pedagoga i psihologa.
- Zadržati postojeći način zaglavlja, navigacije, kartica, tabela, statusa i tipografije ako se potvrdi da je to aktivni institucionalni standard.
- Ne uvoditi novu paletu boja bez razloga.
- Ne dodavati dekorativne animacije koje usporavaju rad.
- Podržati desktop i laptop kao primarne uređaje; mobilni prikaz mora biti funkcionalan.
- Podržati svijetlu/tamnu temu ako je to postojeći obrazac.
- Osigurati čitljivost, kontrast, jasne oznake i tastaturnu navigaciju.
- Ne koristiti ikone bez jasnog značenja.
- Ne koristiti nepotrebne 3D elemente ili vizuelne efekte ako nisu dio potvrđenog dizajna postojećih aplikacija.

## 16.3. Obrasci za unos

- logičke cjeline;
- jasna obavezna i neobavezna polja;
- automatsko čuvanje nacrta ako ga postojeća arhitektura pouzdano podržava;
- potvrda uspješnog čuvanja;
- upozorenje o nepohranjenim izmjenama;
- validacija prije predaje;
- čuvanje unosa pri grešci, koliko arhitektura dozvoljava;
- razumljive poruke o grešci;
- izbjegavati preduge obrasce na jednoj stranici bez navigacije ili grupisanja.

---

# 17. TEHNIČKI ZAHTJEVI — ODLUKE TEK NAKON AUDITA

ACA mora utvrditi i dokumentovati postojeći tehnički obrazac. Sljedeće stavke su obavezne teme audita:

- frontend tehnologija i struktura;
- backend tehnologija;
- izvor trajne pohrane;
- autentifikacija;
- serverska autorizacija;
- hosting i domen;
- API i komunikacija;
- upravljanje konfiguracijom i tajnama;
- verzioniranje;
- sigurnosne kopije;
- logovanje i nadzor;
- izvoz PDF/DOCX;
- mobilna kompatibilnost;
- način testiranja i objave.

**Ne pretpostavljati** da aplikacija treba biti React, Vite, Node, Apps Script, Google Sheets, Supabase ili bilo koja druga tehnologija dok se ne potvrdi da je to važeći i odgovarajući obrazac u postojećim produkcijskim aplikacijama i CANON-u.

Ako postojeća aplikacija pedagoga ili psihologa koristi drugačiju arhitekturu od tehničke dokumentacije pronađene u repozitoriju, ACA mora:
1. identifikovati stvarnu produkcijsku arhitekturu;
2. identifikovati prototipove i zastarjele implementacije;
3. utvrditi koja je verzija autoritativna;
4. objasniti rizike i razlike;
5. predložiti kompatibilan pristup;
6. sačekati odluku ako postoji materijalni konflikt.

## 17.1. Sigurnosni minimum

- autentifikacija na osnovu potvrđenog institucionalnog identiteta;
- serverska autorizacija za svaki zahtjev;
- zaštita od neovlaštenog pristupa i IDOR napada;
- validacija podataka na klijentu i serveru;
- zaštita od XSS, CSRF i injekcija u skladu s tehnologijom;
- sigurno rukovanje sesijama i tokenima;
- ograničenje pokušaja prijave i osjetljivih radnji gdje je primjenjivo;
- sigurna pohrana tajni;
- kontrola upload datoteka;
- audit trag;
- sigurnosne kopije i testiran postupak oporavka;
- bez javnog pristupa bazi ili sirovim podacima;
- bez unošenja tajni u repozitorij;
- bez tvrdnje da je sistem „100% siguran“.

## 17.2. Integritet podataka

- zaštita od dvostrukog slanja;
- kontrola konkurentnih izmjena;
- provjera verzije zapisa prije izmjene;
- transakcijska ili ekvivalentna zaštita gdje je podržana;
- validacija veza između izvještaja, perioda, ustanove i autora;
- audit log za predaju, vraćanje, odobravanje, zaključavanje, izmjenu prava i izvoz osjetljivih podataka.

---

# 18. OBAVEZNI EKRANI

ACA treba isporučiti najmanje sljedeće ekrane, uz prilagođavanje potvrđenom dizajnu postojećih aplikacija.

| Ekran | Minimalna funkcija |
|---|---|
| Prijava | Sigurna prijava prema postojećem institucionalnom obrascu. |
| Početna | Pregled mjeseca, KPI-ja, rokova, rizika i aktivnosti. |
| Mjesečni izvještaj | Kreiranje, uređivanje, validacija i predaja. |
| IDSS pregled | Aktivnosti, pokazatelji, opažanja i prioriteti IDSS-a. |
| IMH pregled | Aktivnosti, pokazatelji, opažanja i prioriteti IMH-a. |
| Harmonizacija | Analiza zajedničkih principa i razlika između ustanova. |
| Mentorstvo | Sesije, opažanja, razvojni ciljevi i evaluacije. |
| Radionice | Plan, realizacija, učesnici, materijali i evaluacija. |
| Potencijali | Uočavanje, planovi obogaćivanja i pregledi. |
| Tranzicije | Tri odvojena tranzicijska procesa i njihovi koraci. |
| Preporuke i mjere | Registar, odgovornost, rokovi, status i dokaz zatvaranja. |
| Rizici | Evidencija prioriteta i statusa postupanja. |
| Kalendar | Sedmični/mjesečni raspored i rokovi. |
| Arhiva | Prethodni izvještaji i poređenje perioda. |
| Pregled uprave | Izvještaji, KPI, odluke, rizici i trendovi. |
| Administracija | Korisnici, prava, periodi, KPI definicije i konfiguracija. |

---

# 19. OBAVEZNI PREDLOŠCI I OBRASCI

Aplikacija treba omogućiti standardizovane obrasce:

1. mjesečni plan rada;
2. mjesečni izvještaj;
3. opažanje nastavnog/odgojno-obrazovnog rada;
4. konsultacija sa stručnim radnikom;
5. mentorska sesija;
6. individualni razvojni plan mentorirane osobe;
7. plan radionice;
8. evaluacija radionice;
9. plan razvoja potencijala;
10. plan tranzicije IMH → IDSS;
11. plan tranzicije predškolska grupa → I razred;
12. individualni plan profesionalne orijentacije IX razreda;
13. evidencija roditeljske konsultacije;
14. registar preporuka i korektivnih mjera;
15. registar rizika;
16. zapis formalnog pregleda 30/90/180 dana;
17. mjesečni KPI pregled;
18. zapis odluke uprave.

Obrasci moraju biti povezani s mjesečnim izvještajem kako bi se podaci mogli agregirati bez ponovnog ručnog unosa. Ne prikazivati osjetljive detalje u agregiranom izvještaju.

---

# 20. TESTIRANJE I KONTROLA KVALITETA

ACA mora izraditi test plan i dokazati prolaz najmanje sljedećih scenarija.

## 20.1. Funkcionalni testovi
- Amina kreira nacrt mjesečnog izvještaja.
- Amina unosi aktivnosti odvojeno za IDSS i IMH.
- Amina unosi KPI rezultat i dokaz.
- Sistem razlikuje nulu od nedostajućeg podatka.
- Sistem prikazuje planirano i realizovano.
- Sistem povezuje otvorene preporuke s narednim mjesecom.
- Sistem evidentira mentorsku sesiju.
- Sistem evidentira radionicu i evaluaciju.
- Sistem evidentira plan razvoja potencijala.
- Sistem prikazuje tri odvojena tranzicijska procesa.
- Sistem generiše mjesečni izvještaj.
- Sistem izvozi i štampa izvještaj.
- Sistem prikazuje arhivu i poređenje mjeseci.

## 20.2. Workflow testovi
- Nacrt se može sačuvati i nastaviti.
- Predaja zahtijeva obavezne provjere.
- Predati izvještaj ne može se tiho izmijeniti.
- Vraćanje na doradu čuva prethodnu verziju i komentar.
- Ponovna predaja čuva historiju.
- Odobravanje/zaključavanje radi samo ako je formalni model potvrđen.
- Zaključani period se ne mijenja bez ovlaštenog postupka.

## 20.3. Sigurnosni testovi
- Neovlašten korisnik ne može otvoriti aplikaciju.
- Korisnik ne može pristupiti podacima druge uloge samo promjenom URL-a ili parametra.
- Korisnik ne može čitati sirove podatke direktno iz baze.
- Prava pristupa provjeravaju se na serveru.
- Osjetljivi zapisi nisu izloženi u općem pregledu.
- Audit log bilježi značajne izmjene.
- Upload ne dozvoljava nedozvoljene tipove ili izvršavanje sadržaja.
- Nema tajni u javnom repozitoriju ili klijentskom kodu.

## 20.4. KPI i obračun testovi
- 80% se prikazuje kao zeleno.
- 79% se prikazuje kao žuto.
- 50% se prikazuje kao žuto.
- 49% se prikazuje kao crveno.
- Kritični propust zaštite djece/sigurnosti/zakonske usklađenosti prikazuje se kao direktan neuspjeh relevantnog kriterija bez obzira na ukupni procenat.
- `N/A` se ne računa kao nula.
- `MISSING_DATA` se ne računa kao nula.
- Ukupni rezultat ne skriva kritičnu stavku.

## 20.5. Testovi upotrebljivosti
- unos osnovne aktivnosti bez nepotrebnih koraka;
- pregled mjeseca na desktopu/laptopu;
- korištenje na mobilnom uređaju;
- čitljivost tabela i izvještaja;
- jasne poruke o grešci;
- očuvanje unosa nakon greške ili prekida, u skladu s tehničkim mogućnostima.

---

# 21. KRITERIJI PRIHVATANJA

Aplikacija se ne smatra završenom dok svi sljedeći kriteriji nisu ispunjeni ili formalno izuzeti pisanom odlukom.

| ID | Kriterij prihvatanja |
|---|---|
| AC-01 | ACA je dokumentovao audit postojećih aplikacija pedagoga i psihologa i identifikovao aktivne produkcijske verzije. |
| AC-02 | Novi UI slijedi potvrđeni institucionalni obrazac i ne uvodi nepotrebnu novu paradigmu. |
| AC-03 | Amina može voditi mjesečni izvještaj za IDSS i IMH odvojeno i objedinjeno. |
| AC-04 | Izvještaj sadrži sve obavezne cjeline iz ovog mandata. |
| AC-05 | Cjelina „Ukupni pedagoški status i harmonizacija IDSS-a i IMH-a“ ima analitički sadržaj, ne samo zbir aktivnosti. |
| AC-06 | KPI-jevi imaju dokumentovane formule, ciljeve, izvore i statuse. |
| AC-07 | Nedostajući podaci razlikuju se od nule. |
| AC-08 | Pragovi 80%, 50–79% i ispod 50% rade ispravno. |
| AC-09 | Safety & Compliance Override funkcioniše nezavisno od ukupnog KPI rezultata. |
| AC-10 | Mentorstvo Adnane Agić i Amine Hrustemović može se zasebno pratiti. |
| AC-11 | Radionice, profesionalni razvoj i evaluacija mogu se pratiti. |
| AC-12 | Razvoj potencijala može se pratiti bez kvota i automatskog etiketiranja. |
| AC-13 | Tri tranzicijska procesa vode se odvojeno. |
| AC-14 | Preporuke i korektivne mjere ostaju otvorene kroz više mjeseci dok se ne zatvore uz dokaz. |
| AC-15 | Mjesečni izvještaj može se pregledati, štampati i izvesti u potvrđenim formatima. |
| AC-16 | Predati izvještaji imaju historiju i ne mogu se tiho prepisati. |
| AC-17 | Autentifikacija i autorizacija su stvarne i provjeravaju se na serverskoj strani. |
| AC-18 | Osjetljivi podaci djece/učenika minimizirani su i zaštićeni. |
| AC-19 | Audit log bilježi značajne promjene. |
| AC-20 | Testirani su funkcionalni, sigurnosni, KPI i workflow scenariji. |
| AC-21 | Aplikacija je objavljena na potvrđenoj institucionalnoj infrastrukturi. |
| AC-22 | Isporučena je tehnička i korisnička dokumentacija. |
| AC-23 | Postoji provjeren postupak sigurnosne kopije i oporavka. |
| AC-24 | Nema otvorenih kritičnih grešaka u zaštiti djece, privatnosti, autorizaciji ili integritetu izvještaja. |

---

# 22. OBAVEZNI ACA ISPORUČIVI REZULTATI

## M01 — Audit izvještaj
- pregled aplikacije pedagoga;
- pregled aplikacije psihologa;
- produkcijski URL-ovi i repozitoriji, ako su dostupni;
- mapa funkcionalnosti;
- mapa tehnologija;
- pregled korisničkih uloga;
- pregled pohrane i modela podataka;
- pregled vizuelnog sistema;
- pregled izvještavanja i izvoza;
- razlike između produkcije, prototipa i repozitorija;
- rizici i otvorena pitanja.

## M02 — Specifikacija zahtjeva
- finalni funkcionalni zahtjevi;
- korisnički tokovi;
- struktura mjesečnog izvještaja;
- KPI katalog i formule;
- statusi i workflow;
- pravila za osjetljive podatke;
- kriteriji prihvatanja;
- registar odluka koje zahtijevaju potvrdu.

## M03 — Tehnička specifikacija
- arhitektura;
- model podataka;
- API ugovor;
- autentifikacija i autorizacija;
- sigurnosni model;
- audit log;
- historija i verzioniranje;
- backup/restore;
- integracije;
- plan migracije, ako je potreban.

## M04 — UI/UX specifikacija
- mapa navigacije;
- wireframe svih ekrana;
- komponente i obrasci;
- desktop i mobilni prikaz;
- prikaz statusa i KPI-ja;
- prikaz mjesečnog izvještaja;
- usklađenost s postojećim aplikacijama.

## M05 — Produkcijska aplikacija
- potpuni izvorni kod;
- trajna pohrana;
- autentifikacija i serverska autorizacija;
- svi potvrđeni moduli;
- izvoz i štampa;
- audit trag;
- testovi;
- produkcijska objava.

## M06 — QA izvještaj
- test slučajevi;
- rezultat svakog testa;
- snimci ekrana ili drugi dokaz;
- poznata ograničenja;
- otvorene greške;
- sigurnosni nalazi;
- potvrda kriterija prihvatanja.

## M07 — Primopredaja
- korisničko uputstvo za Aminu;
- uputstvo za upravu;
- administratorsko uputstvo;
- tehnička dokumentacija;
- postupak backup/restore;
- postupak objave nove verzije;
- evidencija pristupa i vlasništva;
- plan podrške i održavanja.

---

# 23. OTVORENE ODLUKE — NE IZMIŠLJATI

ACA mora u M01/M02 napraviti registar otvorenih odluka. Najmanje sljedeće stavke moraju biti razjašnjene:

1. Koji su tačni URL-ovi i repozitoriji produkcijskih aplikacija pedagoga i psihologa?
2. Koja verzija svake aplikacije je autoritativna?
3. Koja je stvarna tehnička arhitektura produkcijskih aplikacija?
4. Da li Amina koristi postojeći institucionalni korisnički račun ili se kreira novi?
5. Koji je konačni model pristupa uprave?
6. Da li izvještaj prolazi formalno odobravanje ili samo predaju i pregled?
7. Koji su tačni statusi izvještaja i pravila vraćanja na doradu?
8. Koji je konačni izvor kalendara radnih dana i praznika?
9. Koji KPI-jevi su obavezni, a koji informativni?
10. Kako se obračunava ukupni procenat realizacije i koji KPI-jevi ulaze u nazivnik?
11. Koji se podaci smiju prikazati upravi, a koji ostaju ograničeni?
12. Da li se prilozi čuvaju u aplikaciji ili se koriste reference na postojeći institucionalni repozitorij?
13. Koji su službeni predlošci izvještaja i dokumentacije?
14. Koji su rokovi čuvanja i arhiviranja podataka?
15. Ko je vlasnik aplikacije, podataka, repozitorija i produkcijskog okruženja?
16. Koji je datum početka mandata i datumi pregleda 30/90/180 dana?
17. Da li je predloženi raspored 20h IMH + 20h IDSS formalno potvrđen?
18. Koji je konačni ugovorni i organizacijski status funkcije? Aplikacija ne smije sama zaključivati o ugovornim pitanjima.

Ne blokirati audit zbog nedostajućih odgovora. Prikupiti činjenice, pripremiti prijedloge i jasno označiti pitanja koja zahtijevaju odluku.

---

# 24. ZABRANE I GRANICE OPSEGA

ACA ne smije:
- mijenjati ili prepravljati postojeće aplikacije pedagoga i psihologa bez zasebnog odobrenja;
- brisati, preimenovati ili premještati postojeće datoteke bez odobrenja;
- pretpostaviti da prototip predstavlja produkciju;
- izmišljati tehničku arhitekturu, URL-ove, naloge ili podatke;
- uvoditi nepotrebne vanjske plaćene servise ili API-je;
- izlagati bazu ili povjerljive datoteke javnosti;
- koristiti klijentsko skrivanje elemenata kao jedinu zaštitu;
- kopirati detaljne psihološke ili druge povjerljive dosjee u ovaj sistem;
- automatski dijagnosticirati ili etiketirati djecu;
- rangirati djecu ili zaposlenike;
- tretirati broj aktivnosti kao dokaz kvaliteta;
- automatski odobravati izvještaje bez potvrđenog pravila;
- tiho mijenjati predane izvještaje;
- prikazivati nedostajući podatak kao nulu;
- tvrditi da je aplikacija produkcijski spremna bez testiranja i stvarne objave;
- prijaviti uspjeh ako nije provjeren u produkcijskom okruženju.

---

# 25. ZAVRŠNA UPUTA ACA

Počni isključivo s **M01 — Audit postojećeg stanja**.

Prvo pronađi, otvori i pregledaj stvarne aplikacije školskog pedagoga i školskog psihologa koje su u upotrebi. Utvrdi njihove produkcijske verzije i tehničke izvore. Ne oslanjaj se na pretpostavke iz ranijih razgovora ili na prototipove ako nisu potvrđeni kao aktivna produkcija.

Nakon audita isporuči:
1. nalaze i dokaze;
2. šta se može direktno preuzeti iz postojećih aplikacija;
3. šta se mora prilagoditi za pedagoško liderstvo IDSS + IMH;
4. razlike, rizike i otvorena pitanja;
5. prijedlog arhitekture i modela podataka;
6. funkcionalnu specifikaciju;
7. plan implementacije i testiranja;
8. kriterije prihvatanja.

**Ne počinji programiranje dok M01–M04 nisu završeni i prihvaćeni.**

Cilj je stabilna, sigurna, profesionalna i stvarno upotrebljiva aplikacija koja Amini omogućava kvalitetno mjesečno izvještavanje i upravljanje pedagoškim razvojem IDSS-a i IMH-a, a upravi pruža pouzdan uvid u ukupni pedagoški status, rizike, napredak i odluke koje su potrebne.

**ACTA NON VERBA.**
