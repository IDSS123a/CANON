# M04 — UI/UX specifikacija

## 1. Vizuelni jezik
Ista paleta i tipografija kao Pedagog/Psiholog (službene boje IDSS: `#000000`, `#08ABE6`, `#E8262C`, `#035EA1`, `#FFCB29`), svijetla tema, `Segoe UI` sistemski font, zaobljeni paneli, tabularne cifre, responzivni raspored (desktop primarno, mobilni funkcionalan), vidljiv fokus, tastaturna navigacija, `prefers-reduced-motion` poštovan. Bez novih boja i bez dekorativnih animacija koje usporavaju rad (kratka 2D animacija zaglavlja, iskljiva uz reduced-motion).

## 2. Mapa ekrana (navigacija 13 stavki iz mandata §4 + prijava)

| Ekran | Sadržaj | Uloge |
|---|---|---|
| Prijava | Demo ulaz (lider/direktor, sintetički podaci, označeno) · Supabase postavke · e-pošta+lozinka | sve |
| Početna | aktivni period, status izvještaja, rok, KPI sažetak IDSS/IMH s pragovima, otvorene preporuke, rizici hitno/zaštita (upozorenje da hitno ne čeka mjesec), zadaci s rokom, stanje pregleda 30/90/180, upozorenja o nedostajućim podacima | sve |
| Mjesečni izvještaj | izbor godine/mjeseca; cjeline A–N kao kartice; harmonizacija = tablica analitičkih redova (7 polja); KPI tablica; validacija; predaja; historija snimaka; direktor: napomena, vraćanje, odobrenje, zaključavanje | lider/direktor |
| IDSS | aktivnosti IDSS-a (planirano/realizovano), opažanja, konsultacije, prioriteti | lider/direktor |
| IMH | aktivnosti IMH-a (Montessori fokus), adaptacija, konsultacije | lider/direktor |
| Harmonizacija | registar zajedničkih principa: Činjenica→Značenje→Potreba→Mjera→Odgovornost→Rok→Provjera | lider/direktor |
| Mentorstvo | sesije po mentoriranoj osobi (Adnana Agić / Amina Hrustemović), opažanja rada, razvojni ciljevi; napomena: razvojno, ne disciplinski | lider/direktor |
| Radionice | plan i realizacija, ciljna grupa, evaluacija, primjena | lider/direktor |
| Potencijali | uočavanje, više izvora, plan obogaćivanja, pregled 4–8 sedmica; bez kvota | lider/direktor |
| Tranzicije | tri odvojena procesa s koracima (plan/realizacija/status/dokaz) | lider/direktor |
| Preporuke | registar sa statusima OPEN…VERIFIED_CLOSED, prioritet, odgovorna, rok, dokaz zatvaranja | lider/direktor |
| Rizici | kategorije (Rutinsko/Prioritetno/Hitno/Zaštita djeteta), eskalacijsko upozorenje, minimalni podaci | lider/direktor |
| Kalendar | mjesečni prikaz aktivnosti, sesija, radionica, rokova preporuka, roka izvještaja, pregleda 30/90/180 | sve |
| Arhiva | prethodni periodi, statusi, procenti, poređenje mjesec-na-mjesec | sve |
| Pregled uprave | predati/odobreni izvještaji, KPI trend, rizici, odluke (direktor početna) | direktor |
| Administracija | postavke, neradni dani (admin), pregled profila | admin |

## 3. Obrasci za unos
Logičke cjeline u karticama; obavezna polja označena; automatsko čuvanje nacrta (30 s debounce + prije odlaska); potvrda čuvanja; upozorenje o nepohranjenim izmjenama (`beforeunload`); validacija prije predaje sa listom polja; razumljive poruke o grešci; čuvanje nacrta u sessionStorage pri grešci mreže.

## 4. Štampa/PDF
`@media print`: skriva navigaciju i dugmad, čisto formiranje izvještaja sa zaglavljem (ustanova, period, status, datum štampe) i potpisnim mjestima. PDF kroz „Štampa → Sačuvaj kao PDF“.

## 5. Pristupačnost
Kontrast ≥ 4.5:1, `aria-label` na ikonama, skip-link, fokusa vidljiv, forme sa `label`, tabele s `scope`, greške najavljene `role="alert"`.
