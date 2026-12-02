# M02 — Zahtjevi i kriteriji prihvatanja

Verzija: 0.1 (prijedlog za prihvatanje) · Datum: 2. 12. 2026. · Odluke: `DECISION_LOG.md` · Izvor zahtjeva: mandat v1.0.0 (poglavlja su navedena u zagradi).

## 1. Svrha i korisnici

Aplikacija služi Amini Habul za dnevno evidentiranje rada u IDSS-u i IMH-u, a upravi za pregled mjesečnog izvještaja, pokazatelja, rizika i odluka. Nije sistem za psihološke dosjee, medicinsku dokumentaciju ni pojedinačne dosjee djece, i ne zamjenjuje dnevnik, EMIS ni službenu dokumentaciju (1.2).

| Uloga | Smije | Ne smije |
| --- | --- | --- |
| Autor (Amina) | Unos i izmjena vlastitih aktivnosti, planova, registara i izvještaja; predaja; pregled historije | Odobravati vlastiti izvještaj; mijenjati zaključan period |
| Direktor | Pregled izvještaja, KPI, rizika i odluka; komentar; vraćanje; odobravanje; odluke o preporukama; otključavanje uz razlog | Vidjeti povjerljive bilješke autora; mijenjati sadržaj autora |
| Administrator | Korisnici, periodi, KPI definicije, postavke, neradni dani | Čitati osjetljive sadržaje; sam odobravati |
| Ostali | Bez pristupa | — |

## 2. Korisničke priče

- Autor: unosim aktivnost za IDSS ili IMH u nekoliko koraka, odmah nakon što se desi; vidim planirano i realizovano; kad nešto nije izvedeno, upisujem razlog i novi termin.
- Autor: na početku mjeseca upisujem plan; na kraju mjeseca iz evidencije dobijem nacrt izvještaja, dopunjavam ga analizom i predajem.
- Autor: označim hitnu situaciju bez čekanja izvještaja.
- Direktor: vidim koje su mjere otvorene i zakašnjele, šta čeka moju odluku i kakav je trend; vraćam izvještaj s komentarom ili ga odobravam.
- Administrator: održavam periode, rokove, neradne dane i KPI definicije bez ulaska u sadržaj.

## 3. Životni ciklus izvještaja (5.2)

| Mandat | Aplikacija | Napomena |
| --- | --- | --- |
| DRAFT | `nacrt` | Čuva se automatski; revizija raste pri svakoj izmjeni |
| READY_FOR_SUBMISSION | Provjera valjanosti | Nije spremljen status; dugme „Predaj“ je aktivno kad su obavezna polja i provjere ispunjeni |
| SUBMITTED, RESUBMITTED | `podnesen` (ciklus 1, 2, …) | Pri svakoj predaji nastaje nepromjenjiv snimak |
| RETURNED_FOR_CORRECTION | `vracen` | Komentar direktora ≥ 15 znakova; rok za dopunu 3 radna dana |
| APPROVED + LOCKED | `odobren` | Odobren izvještaj je zaključan. Otključavanje: samo direktor, uz razlog, uz trag; nastaje novi ciklus. |

**Rok predaje:** do 5. radnog dana narednog mjeseca. Prvi radni dan je prvi dan u mjesecu koji nije subota, nedjelja ni upisan neradni dan. Rok i neradni dani se podešavaju u administraciji; nema ugrađenog kalendara praznika (5.1). Vremenska zona: Europe/Sarajevo.

## 4. Struktura izvještaja (5.3) i polja

Izvještaj je jedan dokument po mjesecu s cjelinama A–N. Polja označena **auto** računaju se na serveru iz evidencija i ne mogu se ručno mijenjati; **ručno** unosi autor.

| Cjelina | Polja | Izvor | Obavezno za predaju |
| --- | --- | --- | --- |
| A Osnovni podaci | mjesec, školska godina, autor, datum kreiranja, datum predaje, status, napomena o nepotpunim podacima (do 500 znakova) | auto; napomena ručno | Napomena samo ako postoji nepotpun podatak |
| B Sažetak | postignuća, zapažanja, problemi i rizici, promjene u odnosu na prethodni mjesec, podrška uprave, prioriteti za naredni mjesec; potvrda „pregledao sam nacrt“ | Nacrt iz podataka (pravila, bez AI); ručna potvrda | Sva polja i potvrda |
| C IDSS i D IMH (ista struktura po ustanovi) | planirani prioriteti (iz plana); aktivnosti planirano i realizovano po vrsti; sažeci opažanja i konsultacija; podrška učenicima ili djeci (zbirni brojevi); preventivne aktivnosti; saradnja s roditeljima (zbirno); radionice; veza na mentorstvo, potencijale i tranzicije; preporuke i mjere; otvoreni rizici; stanje prethodnih dogovora; **procjena pedagoškog statusa** (stabilno, potrebna pažnja, potrebna korektivna mjera) s obrazloženjem | Brojevi i popisi auto; sažeci, procjena i obrazloženje ručno | Procjena s obrazloženjem i potvrda „dnevnik je kompletan“ |
| E Ukupni pedagoški status i harmonizacija | 15 tema iz mandata; za svaku: činjenica i dokaz, značenje, potreba, mjera, odgovorna osoba, rok, provjera | ručno, uz prijedlog iz podataka | Svaka tema popunjena ili označena „nije primjenjivo ovaj mjesec“ s razlogom |
| F Mentorstvo | po osobi (Adnana Agić, Amina Hrustemović): broj sesija i opažanja, teme, razvojni ciljevi, realizacija koraka, napredak, preostale potrebe, naredni koraci | Brojevi auto; ostalo ručno | Ako sesija nije održana: razlog i novi termin |
| G Radionice i profesionalni razvoj | naziv, tema, ustanova, ciljna grupa, datum, voditelj, cilj, planirani i prisutni, materijali, zaključci, procjena korisnosti, primjena u praksi, datum provjere | Popis auto iz dnevnika | Evaluacija za realizovane radionice |
| H Razvoj potencijala | broj aktivnih planova po ustanovi, područja, izvori opažanja, aktivnosti obogaćivanja, pregledi dospjeli i obavljeni, napredak | Brojevi auto; napredak ručno | — |
| I Tranzicije (tri odvojena procesa) | po procesu: plan, realizacija, naredni koraci, odgovorni, rokovi, potrebe podrške, rizici | Aktivnosti auto; ostalo ručno | Svaki od tri procesa ima unos ili „nije aktivan ovaj mjesec“ |
| J Roditelji | konsultacije i sastanci (zbirno), tematski susreti, teme i potrebe, dogovoreni koraci, otvorena pitanja | Brojevi auto; ostalo ručno | — |
| K Prevencija, dobrobit, sigurnost | preventivne aktivnosti, uočeni trendovi i potrebe, mjere, status, potreba za podrškom, eskalacije (broj i status; bez sadržaja) | Auto i ručno | — |
| L Rizici, preporuke, odluke | prema registrima; novo, u toku, ističe rok, zakašnjelo, čeka odluku, zatvoreno s dokazom | auto | — |
| M Plan za naredni mjesec | prioritet, cilj, ustanova, aktivnost, očekivani rezultat, odgovorna osoba, rok, dokaz, veza s KPI-jem ili mjerom | ručno; postaje „planirano“ sljedećeg mjeseca | Najmanje jedan prioritet po ustanovi |
| N Završna procjena | opća procjena, realizacija plana (auto), ključni pomaci, odstupanja, otvoreni rizici (auto), odluke potrebne od uprave (auto), fokus | Mješovito | Opća procjena i fokus |

**Nula i nedostajući podatak (2.3):** broj iz dnevnika je nula samo ako je autor za tu ustanovu potvrdio „dnevnik za ovaj mjesec je kompletan“. Prije potvrde prikazuje se kao „u toku“. Neunesena brojčana polja nikad se ne pretvaraju u nulu; prikazuju se kao „Nije uneseno“.

## 5. KPI katalog i obračun (6)

**Pravila.** Ostvarenje = realizovano / cilj, najviše 100%, bez zaokruživanja prije poređenja. Zeleno ≥ 80%, žuto ≥ 50% i < 80%, crveno < 50%. Ukupno po ustanovi = prosjek mjesečnih primjenjivih KPI-jeva. `N/A` (uz obrazloženje) i `MISSING_DATA` ne ulaze u prosjek; ukupni rezultat sa `MISSING_DATA` označava se „nepotpun“. Vrste: **M** mjesečni (ulazi u prosjek), **B** binarni mjesečni (100% ili 0%, ulazi u prosjek), **J** jednokratni i **K** kontinuirani (ne ulaze u mjesečni prosjek; prate se u pregledima 30/90/180 dana i u zasebnoj tabeli). Definicije su verzionisane; promjena ne mijenja stare izvještaje. Ciljeve iz mandata uprava potvrđuje u administraciji prije prvog obračuna.

**Safety & Compliance Override (6.2).** Za svaki događaj iz registra rizika kategorije 4 autor bilježi ishod („postupano pravovremeno prema protokolu“ da ili ne). Ako je ishod „ne“, kriterij zaštite i sigurnosti prikazuje se kao neuspjeh, odvojeno i uvijek vidljivo, bez obzira na ukupan procenat. Ukupan procenat nikad ne prikriva tu stavku.

| Kod | KPI | Ust. | Cilj | Formula (izvor: dnevnik, status „realizovano“, u mjesecu) | Vrsta |
| --- | --- | --- | --- | --- | --- |
| I-01 | Početni plan pedagoškog razvoja s najmanje 4 prioriteta | IDSS | 30 dana od početka mandata | Plan potvrđen u roku i broj prioriteta ≥ 4 | J |
| I-02 | Opažanja nastave | IDSS | ≥ 4 mjesečno | Broj opažanja nastave | M |
| I-03 | Konsultacije s nastavnicima | IDSS | ≥ 4 | Broj konsultacija | M |
| I-04 | Mentorske sesije s Adnanom Agić | IDSS | ≥ 4 | Broj sesija s tom osobom | M |
| I-05 | Opažanja rada Adnane Agić | IDSS | ≥ 2 | Broj opažanja rada te osobe | M |
| I-06 | Preventivna aktivnost za učenike | IDSS | ≥ 1 | Broj preventivnih aktivnosti | M |
| I-07 | Radionica za stručne radnike | IDSS | ≥ 1 | Broj radionica ciljne grupe „stručni radnici“ | M |
| I-08 | Roditeljska radionica ili program | IDSS | Prema godišnjem planu | Realizovano / planirano za taj mjesec; `N/A` ako nije planirano | M |
| I-09 | Početna procjena prioritetne situacije | IDSS | ≤ 2 radna dana; hitno odmah | Situacije s procjenom u roku / sve prioritetne situacije; `N/A` ako ih nije bilo | M |
| I-10 | Dokumentovan status preporuka | IDSS | ≥ 80% | Otvorene preporuke sa statusom i datumom pregleda u mjesecu / sve otvorene | M |
| I-11 | Roditeljske konsultacije realizovane ili pravovremeno ponovo zakazane | IDSS | ≥ 90% | (Realizovane + ponovo zakazane u roku) / zakazane | M |
| M-01 | Početni plan pedagoškog razvoja s najmanje 4 prioriteta | IMH | 30 dana | Kao I-01 | J |
| M-02 | Opažanja odgojno-obrazovnog rada | IMH | ≥ 4 | Kao I-02 | M |
| M-03 | Konsultacije s odgajateljima | IMH | ≥ 4 | Kao I-03 | M |
| M-04 | Mentorske sesije s Aminom Hrustemović | IMH | ≥ 4 | Kao I-04 | M |
| M-05 | Opažanja rada Amine Hrustemović | IMH | ≥ 2 | Kao I-05 | M |
| M-06 | Praćenje adaptacije | IMH | Kontinuirano | Broj unosa praćenja; bez boje i procenta | K |
| M-07 | Preventivne i razvojne aktivnosti | IMH | ≥ 2 | Broj aktivnosti | M |
| M-08 | Radionica za stručne radnike | IMH | ≥ 1 | Kao I-07 | M |
| M-09 | Roditeljska radionica ili program | IMH | Prema planu | Kao I-08 | M |
| M-10 | Početna procjena prioritetne situacije | IMH | ≤ 2 radna dana | Kao I-09 | M |
| M-11 | Dokumentovan status preporuka | IMH | ≥ 80% | Kao I-10 | M |
| M-12 | Roditeljske konsultacije | IMH | ≥ 90% | Kao I-11 | M |
| Z-01 | Mjesečni izvještaj predat u roku | Zajednički | Do 5. radnog dana | Datum predaje ≤ rok: 100% ili 0% (jedna vrijednost, prikazana uz obje ustanove) | B |
| Z-02 | Protokol za uočavanje i razvoj potencijala | Zajednički | Do 60. dana | Protokol uspostavljen u roku | J |
| TR-1 | Tranzicija IMH → IDSS predškolska: ≥ 3 zajedničke aktivnosti u ciklusu | Zajednički | ≥ 3 | Broj aktivnosti u ciklusu, kad je izvedivo | J |
| TR-2 | Tranzicija predškolska → I razred: ≥ 2 posjete i ≥ 2 zajedničke aktivnosti | IDSS | ≥ 2 + ≥ 2 | Brojevi u ciklusu, kad je izvedivo | J |
| TR-3 | Tranzicija IX razred → srednja škola: svi učenici imaju profil i plan koraka | IDSS | 100% | Učenici s profilom / učenici IX razreda | J |

## 6. Evidencije koje hrane izvještaj (19)

Dnevnik aktivnosti (opažanje, konsultacija, mentorska sesija, radionica, roditeljska konsultacija, preventivna aktivnost, tranzicijska aktivnost, praćenje adaptacije) pokriva obrasce 3, 4, 5, 7, 8, 13. Posebni registri: mjesečni plan (1), razvojni plan mentorirane osobe (6), plan razvoja potencijala (9), tri plana tranzicije (10, 11, 12), preporuke i korektivne mjere (14), rizici (15), formalni pregledi 30/90/180 (16), odluke uprave (18). Obrazac 2 je izvještaj, a 17 je KPI pregled iz izvještaja. Svi su povezani tako da se agregiraju bez ponovnog unosa.

**Statusi preporuka:** OPEN, IN_PROGRESS, WAITING_FOR_DECISION, BLOCKED, COMPLETED_PENDING_REVIEW, VERIFIED_CLOSED, CANCELLED_WITH_REASON. Zatvaranje traži dokaz ili obrazloženje; rok se ne zatvara sam. Mjera ostaje u narednim izvještajima dok se ne zatvori. Nazivi i tok se usklađuju s QP_04 (N-03).

## 7. Osjetljivi podaci i hitna eskalacija (2.5, 11, 12)

- Samo zbirni podaci o djeci. Pojedinačna djeca i učenici u evidencijama imaju šifru, bez imena; polja slobodnog teksta imaju najviše 300 znakova i trajno upozorenje.
- Aplikacija ne donosi zaključke o djeci, ne daje etikete („daroviti“ i slično), nema kvota i ne rangira djecu ni zaposlene.
- Povjerljive bilješke mentorstva vidi samo autor.
- **Hitna oznaka:** dugme dostupno u svakom ekranu; bilježi ustanovu, datum i vrijeme, kategoriju (3 ili 4), referencu na protokol, odgovornu osobu, status i „direktor obaviješten“ (da/ne). Odmah se prikazuje direktoru na početnoj stranici; ne čeka izvještaj. Aplikacija **ne šalje e-poštu ni poruke**, pa autor mora obavijestiti nadležne osobe direktno prema protokolu; to piše uz dugme. Opis slučaja ne unosi se.
- Kategorije rizika: 1 rutinsko, 2 prioritetno, 3 hitno, 4 zaštita djeteta ili zakonska usklađenost.

## 8. Greške, konflikti, ponovno slanje

Istovremena izmjena istog zapisa: druga izmjena se odbija s porukom i prikazom aktuelne verzije. Dvostruko slanje iste predaje: server vraća prvi rezultat. Prekid veze: unos ostaje u pregledniku i ponovo se šalje. Istek sesije: prijava i povratak na isti ekran. Brisanja nema; stornirani zapisi ostaju s razlogom.

## 9. Pristupačnost i performanse

Tastaturna navigacija i vidljiv fokus, kontrast boja prema postojećem izgledu, boja nikad nije jedina oznaka (uz boju uvijek tekst), tabele čitljive na telefonu, desktop i laptop su primarni. Ekran se otvara u ≤ 3 s na običnoj vezi; spremanje nacrta ≤ 2 s.

## 10. Izvan obima

Psihološki ili medicinski dosjei; zamjena za dnevnik i EMIS; automatsko obavještavanje; prilozi (O-12); AI ocjena (D-05); bodovi i rangovi (D-01); ugovorni status funkcije; raspodjela sati kao činjenica (O-17).

## 11. Kriteriji prihvatanja i testovi

| ID | Dokaz (test) |
| --- | --- |
| AC-01 | M01 izvještaj prihvaćen |
| AC-02 | Pregled izgleda u M04 i testovi u pregledniku usklađeni s uzorkom |
| AC-03 | Test toka: izvještaj za IDSS i IMH zasebno i objedinjeno |
| AC-04 | Test: sve cjeline A–N u izvještaju i u štampi |
| AC-05 | Test: cjelina E ne može se predati bez 15 tema |
| AC-06 | Katalog u ovom dokumentu + test pariteta formula JS/SQL |
| AC-07 | Testovi: nula nasuprot „Nije uneseno“ |
| AC-08 | Testovi: 80%, 79%, 50%, 49% |
| AC-09 | Test: propust u kategoriji 4 ostaje crven pri 100% ostalih |
| AC-10 | Test: odvojeno praćenje dvije mentorirane osobe |
| AC-11 | Test: radionica s evaluacijom |
| AC-12 | Test: nema kvota, etiketa ni rang liste |
| AC-13 | Test: tri tranzicije odvojeno |
| AC-14 | Test: mjera ostaje otvorena kroz više mjeseci |
| AC-15 | Test: pregled, štampa, izvoz PDF-a |
| AC-16 | Test: predati izvještaj ne može se tiho izmijeniti |
| AC-17 | Testovi napada: serverska provjera uloge, ustanove i perioda |
| AC-18 | Test: direktor ne dobija povjerljive bilješke |
| AC-19 | Test: revizorski trag |
| AC-20 | Izvještaj M06 |
| AC-21 | Objava na potvrđenoj infrastrukturi (O-15) |
| AC-22 | Dokumentacija M07 |
| AC-23 | Izvoz baze i probno vraćanje |
| AC-24 | Nema otvorenih kritičnih grešaka |
