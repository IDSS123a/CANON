# IDSS Pedagoško vodstvo — Web aplikacija

Interna web aplikacija za **Aminu Habul**, nositeljicu funkcije pedagoškog liderstva (pedagoško vodstvo) za **Internationale Deutsche Schule Sarajevo (IDSS)** i **International Montessori House (IMH)**: kontinuirano evidentiranje, mjesečno izvještavanje upravi, praćenje ukupnog pedagoškog statusa obje ustanove, harmonizaciju, mentorstvo, radionice, razvoj potencijala, tri tranzicijska procesa, registar preporuka i rizika te arhivu s poređenjem perioda.

Izvorni mandati: `ACA_MANDATE_AMINA_HABUL_PEDAGOSKO_LIDERSTVO_WEB_APP_v1.0.0.md` i `Plan_pedagoskog_liderstva_Amina_Habul_IDSS_IMH.pdf` (arhivirani nalazi u `mandates/`).

## Arhitektura — isti institucionalni obrazac kao Pedagog i Psiholog

- **Frontend:** jedna samostalna datoteka `index.html` (CSS i JavaScript ugrađeni, bez vanjskih biblioteka, fontova i CDN-ova). Jedini vanjski resurs je logotip IDSS-a.
- **Backend:** Supabase (PostgreSQL + Auth), **nova shema `lider`** u postojećem projektu, sve funkcije prefiksa `idss_pv_*`. Sva pravila (validacija, rokovi, statusi, ovlaštenja) izvršavaju se na serveru; klijent ih samo prikazuje.
- **Sav tekst u aplikaciji je na bosanskom jeziku (latinica).** Kod i tehnička dokumentacija su na engleskom.
- **Demo režim:** „Uđi kao lider (demo)“ / „Uđi kao direktor (demo)“ — sintetički podaci, ostaju samo u pregledniku, jasno označeno.

## Uloge

| Uloga | Pristup |
|---|---|
| `lider` (Amina Habul) | Unos i uređivanje aktivnosti, KPI podataka, mentorskih sesija, radionica, potencijala, tranzicija, preporuka i rizika; mjesečni izvještaj (nacrt → predaja); arhiva |
| `direktor` | Pregled izvještaja i pokazatelja, vraćanje na doradu s napomenom, odobravanje i zaključavanje perioda |
| `admin` | Tehnička administracija (postavke, neradni dani); bez automatskog prava na čitanje osjetljivih sadržaja |

## Postavljanje Supabase-a (jednokratno)

1. Supabase Dashboard → **SQL Editor** → pokrenite `supabase/ALL_001-004.sql` (ili 001–004 redom). Skripte se mogu ponavljati. Ako su 001–003 već primijenjene, dovoljno je pokrenuti samo `supabase/004_public_rpc.sql`.
   - 004 stvara javne RPC ulazne tačke `public.idss_pv_*` (isti obrazac kao Psiholog: `public.idss_psih_*`) — **nije potrebno** dodavati šemu `lider` u *Data API → Exposed schemas* (DEC-28).
2. **Authentication → Users → Add user**: kreirajte račune za lidera i direktora (e-pošta + lozinka):
   - `amina.habul@outlook.com` (lider — Amina Rizvan Habul),
   - `direktor@idss.ba` (direktor — Davor Mulalić).
   (Račun mora prvo postojati u Auth-u; admin nalog se definiše kod primopredaje — DEC-13.)
3. Dodijelite uloge u SQL Editoru:
   ```sql
   select lider.idss_pv_dodaj_profil('amina.habul@outlook.com', 'Amina Rizvan Habul', 'lider', '2027-01-04');
   select lider.idss_pv_dodaj_profil('direktor@idss.ba', 'Davor Mulalić', 'direktor', '2027-01-04');
   ```
   (posljednji argument je datum početka mandata — iz njega se računaju pregledi 30/90/180 dana; račun bez profila nema pristup).
4. Neradni dani su već seed-ovani skriptom (identno aplikaciji Pedagog). Dopunite po školskom kalendaru:
   ```sql
   insert into lider.neradni_dani (datum, naziv) values ('2027-03-01', 'Dan nezavisnosti BiH');
   ```
5. Otvorite aplikaciju → prijava e-poštom i lozinkom (veza je već ugrađena u `index.html`).
6. (Preporuka) U Auth postavkama isključite javnu registraciju (Sign-ups).

Veza se ugrađuje pri buildu: `python3 build.py --url https://<ref>.supabase.co --kljuc <ANON_KLJUC>` (ključ je javni anon/publishable — `service_role` se nikad ne ugrađuje). Panel „Postavke veze“ ne postoji (uklonjen u v1.0.4, DEC-27).

Demo režim (v1.0.0) je uklonjen iz korisničkog sučlja u v1.0.1 — aplikacija je isključivo produkcijska (DEC-24).

## Proces mjesečnog izvještavanja

Izvještaj ima obavezne cjeline A–N (mandat §5.3), uključujući centralnu analitičku cjelinu **„Ukupni pedagoški status i harmonizacija IDSS-a i IMH-a“** (Činjenica → Značenje → Potreba → Mjera → Odgovornost → Rok → Provjera). Rok predaje: **5. dan sljedećeg mjeseca ili prvi radni dan poslije** (konfigurabilno, računa server kroz `lider.rok_podnosenja`). Statusi: `nacrt → podnesen → vracen → ponovo podnesen → odobren → zakljucan`. Predati izvještaj je nepromjenjiv — svaka predaja kreira snimak (`izvjestaj_snimci`); vraćanje čuva prethodnu verziju i napomenu direktora.

## KPI i pragovi

- Zeleno ≥ 80 %, žuto 50–79 %, crveno < 50 %.
- `N/A` i `MISSING_DATA` se ne računaju kao nula i ne ulaze u nazivnik ukupnog procenta.
- **Safety & Compliance Override:** ozbiljan propust zaštite djece, sigurnosti ili zakonske usklađenosti (`kritican_propust`) je direktan neuspjeh relevantnog kriterija — nezavisno od ukupnog procenta.

## Provjere

```bash
SUPABASE_URL='https://<ref>.supabase.co' SUPABASE_KEY='<anon>' \
  python3 build.py                        # RELEASE: ugrađuje vezu u index.html
python3 build.py --out /tmp/check.html   # BEZ parametara: nikad ne pisati u index.html!
bash tests/run.sh                        # statika + render e2e (jsdom); SQL asercije uz DATABASE_URL
node tests/e2e/render.mjs                # render e2e (npm install jsdom)
python3 tests/e2e/smoke.py               # Playwright (opcionalno)
node --check src/logika.js               # sintaksa
```

> **UPOZORENJE (DEC-27):** `python3 build.py` bez `--url/--kljuc` ugrađuje praznu
> konfiguraciju. Nikad ga ne pokretati bez `--out` na putanji produkcijskog
> `index.html` — tako je v1.0.1–v1.0.3 tiho izgubila ugrađenu vezu.

## Objava (GitHub Pages)

Workflow `.github/workflows/deploy-pedagog.yml` (u korijenu CANON-a) objavljuje Pedagog na korijenu stranice, Psiholog na `/Psiholog/` i Pedagoško vodstvo na `/Pedagosko-vodstvo/` pri svakom pushu na `main`.
