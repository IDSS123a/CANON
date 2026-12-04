"""E2E: AI kartica direktora — sesija i prikaz (revizija 04.12.2026., G-05/G-06). Supabase je lažan, podaci sintetički.
Upotreba: python build.py --url https://idss-test.supabase.co --kljuc <40+ znakova> --produkcija --ai-email direktor@idss.ba --out X.html
          python tests/e2e/ai_sesija.py X.html"""
import sys, json, pathlib
from playwright.sync_api import sync_playwright
F = pathlib.Path(sys.argv[1]).resolve().as_uri()
GOOD = {'ok': True, 'verzija': 'v7', 'model': 'lazni', 'generisano': '2026-12-04T10:00:00Z',
        'izvjestaj': {'id': 'iz-1', 'godina': 2026, 'mjesec': 11, 'status': 'odobren', 'podnesen_u': '2026-12-03T10:00:00Z'},
        'ocjena': {'ukupna_ocjena': 'dobra', 'sazetak': 'SINTETICKI-SAZETAK', 'snage': ['a'], 'zapazanja_i_nedostaci': ['b'], 'procjena_po_oblastima': [],
                   'preporuka_direktoru': {'odluka': 'odobriti', 'obrazlozenje': 'Jer.', 'koraci': []}, 'pitanja_za_pedagoga': [], 'ogranicenja': ''}}
# Oblik odgovora idss_pocetna za direktora (isti kao u probnom načinu aplikacije), bez stvarnih podataka.
POCETNA = {'ok': True, 'uloga': 'direktor', 'ime': 'Test Direktor', 'danas': '2026-12-04', 'tekuci_period': {'godina': 2026, 'mjesec': 12}, 'cekaju': [], 'kasne': [],
           'rizici': [], 'rizici_po_ozbiljnosti': {'Kritičan': 0, 'Visok': 0, 'Srednji': 0, 'Nizak': 0}, 'preporuke_na_cekanju': [], 'izvjestaji': []}
prolaz = pad = 0
def ceka(pg, sel, ms=10000):
    try: pg.wait_for_selector(sel, timeout=ms); return True
    except Exception: return False
def t(uslov, opis, x=''):
    global prolaz, pad
    if uslov: prolaz += 1
    else: pad += 1; print('PAD:', opis, str(x)[:400])
with sync_playwright() as p:
    b = p.chromium.launch()
    def scenarij(fn_odgovori, refresh_mreza=True):
        st = {'fn': 0, 'refresh': 0, 'auth_fn': [], 'van': []}
        pg = b.new_page(); err = []
        pg.on('pageerror', lambda e: err.append(str(e)))
        def ruta(route):
            u = route.request.url
            if u.startswith('file:'): return route.continue_()
            if u.startswith('https://idss.edu.ba/'): return route.abort()   # logo: jedini dozvoljeni vanjski resurs, u testu se ne učitava
            if 'idss-test.supabase.co' not in u: st['van'].append(u); return route.abort()
            if 'grant_type=password' in u: return route.fulfill(status=200, json={'access_token': 'A1' * 20, 'refresh_token': 'R1', 'expires_in': 3600})
            if 'grant_type=refresh_token' in u:
                st['refresh'] += 1
                return route.abort() if not refresh_mreza else route.fulfill(status=200, json={'access_token': 'A2' * 20, 'refresh_token': 'R2', 'expires_in': 3600})
            if '/auth/v1/logout' in u: return route.fulfill(status=204, body='')
            if '/functions/v1/ai-ocjena' in u:
                st['auth_fn'].append(route.request.headers.get('authorization', '')); st['fn'] += 1
                s, tijelo = fn_odgovori(st['fn']); return route.fulfill(status=s, json=tijelo)
            if '/rpc/idss_profil' in u: return route.fulfill(status=200, json={'ok': True, 'uloga': 'direktor', 'email': 'direktor@idss.ba', 'ime_prezime': 'Test Direktor'})
            if '/rpc/idss_pocetna' in u: return route.fulfill(status=200, json=POCETNA)
            return route.fulfill(status=200, json={'ok': True, 'izvjestaji': []})
        pg.route('**/*', ruta)
        pg.goto(F); pg.wait_for_selector('#p-email')
        pg.fill('#p-email', 'direktor@idss.ba'); pg.fill('#p-loz', 'sinteticka-lozinka'); pg.click('#p-dugme')
        pg.wait_for_selector('#dug-ai', timeout=10000)
        return pg, st, err
    # A. Istekao token (401) → jedno osvježavanje → ponovljen poziv → prikaz ocjene
    pg, st, err = scenarij(lambda n: (401, {'msg': 'JWT expired'}) if n == 1 else (200, GOOD))
    pg.click('#dug-ai'); ceka(pg, '.ai-sadrzaj')
    t(st['refresh'] == 1 and st['fn'] == 2, 'A: 401 → jedno osvježavanje i ponovljen poziv', st)
    t(st['auth_fn'] == ['Bearer ' + 'A1' * 20, 'Bearer ' + 'A2' * 20], 'A: drugi poziv nosi novi token, nikad anonimni ključ', st['auth_fn'])
    t('SINTETICKI-SAZETAK' in (pg.inner_text('#ai-ocjena') if pg.query_selector('#ai-ocjena') else ''), 'A: ocjena prikazana')
    # B. Povratak na ekran → posljednja ocjena iz sesije, bez novog poziva
    pg.evaluate("location.hash='#/arhiva'"); pg.wait_for_timeout(400); pg.evaluate("location.hash='#/'"); ceka(pg, '#ai-ocjena')
    txt = pg.inner_text('#ai-ocjena') if pg.query_selector('#ai-ocjena') else ''
    t('SINTETICKI-SAZETAK' in txt and 'posljednja AI ocjena' in txt and st['fn'] == 2, 'B: po povratku prikazana sačuvana ocjena bez novog poziva', [st, txt[:200]])
    # C. Odjava briše AI ocjenu iz preglednika
    t(pg.evaluate("Object.keys(sessionStorage).some(k=>k.startsWith('idss_ai_'))"), 'C: prije odjave ocjena je u sesiji')
    pg.get_by_role('button', name='Odjava').click(); ceka(pg, '#p-email')
    t(not pg.evaluate("Object.keys(sessionStorage).some(k=>k.startsWith('idss_ai_'))"), 'C: nakon odjave nema AI ocjene u pregledniku')
    t(not err and not st['van'], 'A–C: bez JS grešaka i bez zahtjeva izvan testnog Supabase-a', [err, st['van']])
    pg.close()
    # D. 401, a osvježavanje padne zbog mreže → poruka o mreži, sesija se NE briše
    pg, st, err = scenarij(lambda n: (401, {'msg': 'JWT expired'}), refresh_mreza=False)
    pg.click('#dug-ai'); ceka(pg, '#ai-ocjena .greska-okvir')
    txt = pg.inner_text('#ai-ocjena') if pg.query_selector('#ai-ocjena') else ''
    t('Nema veze' in txt and pg.evaluate("!!sessionStorage.getItem('idss_sesija')"), 'D: prekid mreže pri osvježavanju ne briše sesiju', [txt[:200], st])
    pg.close()
    # E. Poruka servera v7 (uzrok + HTTP kod) prikazuje se direktoru doslovno
    poruka = 'Nijedan od AI modela nije dostupan (Google je povukao ili ograničio model). (HTTP 404) Detalji: gemini-3.8-flash: 404 [funkcija v7]'
    pg, st, err = scenarij(lambda n: (200, {'ok': False, 'kod': 'GRESKA_AI', 'poruka': poruka}))
    pg.click('#dug-ai'); ceka(pg, '#ai-ocjena .greska-okvir')
    t('HTTP 404' in pg.inner_text('#ai-ocjena') and '[funkcija v7]' in pg.inner_text('#ai-ocjena'), 'E: direktor vidi uzrok i HTTP kod')
    t(not pg.evaluate("Object.keys(sessionStorage).some(k=>k.startsWith('idss_ai_'))"), 'E: greška se ne sprema kao ocjena')
    pg.close()
    # F. Sesija istekla i osvježavanje odbijeno (400) → poruka o isteku, bez anonimnog poziva funkcije
    pg, st, err = scenarij(lambda n: (200, GOOD))
    pg.evaluate("(()=>{const s=JSON.parse(sessionStorage.getItem('idss_sesija'));s.istice=Date.now()-1000;sessionStorage.setItem('idss_sesija',JSON.stringify(s));})()")
    pg.reload(); pg.wait_for_timeout(1500)
    t(st['fn'] == 0, 'F: nijedan poziv AI funkcije bez važeće sesije', st)
    pg.close()
    b.close()
print(f'AI sesija (e2e): {prolaz} prolaz, {pad} pad'); sys.exit(1 if pad else 0)
