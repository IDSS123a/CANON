"""Probno okruženje za preglednik (obrazac aplikacije Psiholog, revizija 05.12.2026.):
stvarna lokalna baza iza presretnutih Supabase zahtjeva, bez mreže i bez stvarnih podataka."""
import json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from lib import rpc, reset, korisnik

URL = 'https://mundbastjijqnhpvdtzj.supabase.co'
LOZINKA = 'Lozinka123!'
KORISNICI = {}          # e-pošta → uuid
TRAJANJE = {}           # e-pošta → trajanje tokena u sekundama (zadano 3600)
ZAHTJEVI = []           # (funkcija, Authorization) svakog RPC poziva


def priprema():
    reset()
    for em, ime, uloga in [('lider@primjer.invalid', 'Lider Test', 'lider'),
                           ('direktor@primjer.invalid', 'Direktor Test', 'direktor'),
                           ('admin@primjer.invalid', 'Admin Test', 'admin')]:
        KORISNICI[em] = korisnik(em, ime, uloga)


def rukuj(route):
    req = route.request
    h = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*'}
    if req.method == 'OPTIONS':
        return route.fulfill(status=204, headers=h)
    p = req.url[len(URL):]
    if p.startswith('/auth/v1/token'):
        b = json.loads(req.post_data or '{}')
        if 'refresh_token' in b:
            u = b['refresh_token'].split('.')[1]
        else:
            u = KORISNICI.get(b.get('email'))
            if not u or b.get('password') != LOZINKA:
                return route.fulfill(status=400, headers=h, content_type='application/json',
                                     body=json.dumps({'error': 'invalid_grant', 'error_description': 'Invalid login credentials'}))
        em = [k for k, v in KORISNICI.items() if v == u][0]
        return route.fulfill(status=200, headers=h, content_type='application/json', body=json.dumps(
            {'access_token': 'a.' + u, 'refresh_token': 'r.' + u, 'expires_in': TRAJANJE.get(em, 3600), 'user': {'email': em}}))
    m = re.match(r'/rest/v1/rpc/(idss_pv_\w+)$', p)
    if m:
        auth = req.headers.get('authorization', '')
        ZAHTJEVI.append((m.group(1), auth))
        sub = auth.split('a.')[1] if auth.startswith('Bearer a.') else None
        if not sub:   # javni ključ: kao PostgREST s ulogom anon (bez prava na ulazne tačke)
            return route.fulfill(status=401, headers=h, content_type='application/json',
                                 body=json.dumps({'code': '42501', 'message': 'permission denied'}))
        r, e = rpc(sub, m.group(1), **json.loads(req.post_data or '{}'))
        if r is None:
            return route.fulfill(status=400, headers=h, content_type='application/json', body=json.dumps({'message': e}))
        return route.fulfill(status=200, headers=h, content_type='application/json', body=json.dumps(r))
    return route.fulfill(status=404, headers=h, body='{}')


def slika(pg, path, **k):
    """Snimak ekrana je samo dokumentacija: ako ga okruženje ne može napraviti, test se nastavlja."""
    try:
        pg.screenshot(path=path, **k)
    except Exception as e:
        print('UPOZORENJE: snimak ekrana nije napravljen:', os.path.basename(path), str(e).splitlines()[0][:100])


def pokreni(p, vp=None):
    br = p.chromium.launch()
    ctx = br.new_context(viewport=vp or {'width': 1440, 'height': 900}, locale='bs-BA')
    ctx.route(URL + '/**', rukuj)
    # Slike škole: prazna slika umjesto mreže (test ne zavisi od interneta).
    ctx.route('https://idss.edu.ba/**', lambda r: r.fulfill(status=200, content_type='image/svg+xml', body='<svg xmlns="http://www.w3.org/2000/svg"/>'))
    pg = ctx.new_page()
    greske = []
    pg.on('pageerror', lambda e: greske.append('PAGEERROR ' + str(e)))
    pg.on('console', lambda m: greske.append('CONSOLE ' + m.text) if m.type == 'error' else None)
    pg.on('dialog', lambda d: d.accept())
    return br, ctx, pg, greske
