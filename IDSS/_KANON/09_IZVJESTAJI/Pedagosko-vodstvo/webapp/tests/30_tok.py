"""30_tok.py — tok mjesečnog izvještaja kroz javne ulazne tačke (kao preglednik preko PostgREST-a).

Lider: nacrt → validacija → predaja; direktor: vraćanje → ponovna predaja → odobrenje → zaključavanje.
Registri, KPI na početnoj (D1a), revizorski trag, nepromjenjivi snimci. Samo sintetički podaci.
Pokretanje: python tests/30_tok.py   (postavke baze: vidi tests/lib.py)
"""
import os, sys, uuid
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import T, reset, korisnik, rpc, sql, J, potpun_sadrzaj

t = T()
reset()
LI = korisnik('lider@primjer.invalid', 'Lider Test', 'lider')
DI = korisnik('direktor@primjer.invalid', 'Direktor Test', 'direktor')
G, M = 2027, 1           # rok 05.02.2027. → predaja danas je na vrijeme
GK, MK = 2025, 1         # rok 05.02.2025. → predaja danas kasni


def r_(sub, fn, **kw):
    r, e = rpc(sub, fn, **kw)
    if r is None:
        print('GREŠKA', fn, e)
    return r or {}


# ---------- profil i početna ----------
p = r_(LI, 'idss_pv_profil')
t.check(p.get('ok') and p['profil']['uloga'] == 'lider' and len(p['kpi_definicije']) == 17, 'lider: profil i 17 KPI definicija')
p = r_(DI, 'idss_pv_profil')
t.check(p.get('ok') and p['profil']['uloga'] == 'direktor', 'direktor: profil')
po = r_(LI, 'idss_pv_pocetna', p_godina=G, p_mjesec=M)
t.check(po.get('ok') and po['podaci']['izvjestaj'] is None and po['podaci']['kpi']['ukupno'] is None, 'početna bez izvještaja i bez KPI')
t.check(po['podaci']['rok_podnosenja'] == '2027-02-05', 'rok predaje za januar 2027.', po['podaci'].get('rok_podnosenja'))
t.check(r_(LI, 'idss_pv_pocetna', p_godina=G, p_mjesec=13).get('kod') == 'PARAMETAR', 'neispravan mjesec odbijen')

# ---------- nacrt ----------
z1 = str(uuid.uuid4())
n = r_(LI, 'idss_pv_spremi_nacrt', p_godina=G, p_mjesec=M, p_sadrzaj=J({}), p_revizija=None, p_zahtjev=z1)
t.check(n.get('ok') and n['revizija'] == 1, 'prvi nacrt (revizija 1)', n)
t.check(r_(LI, 'idss_pv_spremi_nacrt', p_godina=G, p_mjesec=M, p_sadrzaj=J([]), p_revizija=1, p_zahtjev=None).get('kod') == 'PARAMETAR', 'sadržaj mora biti objekat')

# predaja praznog nacrta: VALIDACIJA (ranije: greška baze „malformed array literal“)
pd = r_(LI, 'idss_pv_podnesi', p_godina=G, p_mjesec=M, p_revizija=1, p_zahtjev=None)
t.check(pd.get('kod') == 'VALIDACIJA' and set(pd.get('polja', [])) == {'B_postignuca', 'B_prioriteti', 'E_harmonizacija', 'N_opca_procjena', 'N_fokus_narednog'},
        'prazan nacrt: validacija navodi sva obavezna polja', pd)

# prazan analitički red ne zadovoljava cjelinu E
s = potpun_sadrzaj(); s['E'] = [{'c_injenica': '  ', 'znacenje': ''}]
n = r_(LI, 'idss_pv_spremi_nacrt', p_godina=G, p_mjesec=M, p_sadrzaj=J(s), p_revizija=1, p_zahtjev=str(uuid.uuid4()))
pd = r_(LI, 'idss_pv_podnesi', p_godina=G, p_mjesec=M, p_revizija=n.get('revizija'), p_zahtjev=None)
t.check(pd.get('kod') == 'VALIDACIJA' and pd.get('polja') == ['E_harmonizacija'], 'prazan analitički red se ne računa', pd)

z2 = str(uuid.uuid4())
n = r_(LI, 'idss_pv_spremi_nacrt', p_godina=G, p_mjesec=M, p_sadrzaj=J(potpun_sadrzaj()), p_revizija=n.get('revizija'), p_zahtjev=z2)
REV = n.get('revizija')
t.check(n.get('ok') and REV == 3, 'potpun nacrt sačuvan (revizija 3)', n)
t.check(r_(LI, 'idss_pv_spremi_nacrt', p_godina=G, p_mjesec=M, p_sadrzaj=J(potpun_sadrzaj()), p_revizija=REV, p_zahtjev=z2).get('kod') == 'VEC_SAUVANO', 'ponovljen zahtjev se ne upisuje dvaput')
t.check(r_(LI, 'idss_pv_spremi_nacrt', p_godina=G, p_mjesec=M, p_sadrzaj=J({}), p_revizija=1, p_zahtjev=None).get('kod') == 'ZASTARJELO', 'zastarjela revizija odbijena')
t.check(r_(LI, 'idss_pv_podnesi', p_godina=G, p_mjesec=M, p_revizija=REV - 1, p_zahtjev=None).get('kod') == 'ZASTARJELO', 'predaja sa zastarjelom revizijom odbijena')

# ---------- predaja ----------
zp = str(uuid.uuid4())
pd = r_(LI, 'idss_pv_podnesi', p_godina=G, p_mjesec=M, p_revizija=REV, p_zahtjev=zp)
t.check(pd.get('ok') and pd['ciklus'] == 1 and pd['na_vrijeme'] is True, 'izvještaj podnesen na vrijeme (ciklus 1)', pd)
t.check(r_(LI, 'idss_pv_podnesi', p_godina=G, p_mjesec=M, p_revizija=REV, p_zahtjev=zp).get('kod') == 'VEC_PODNESENO', 'ponovljena predaja (isti zahtjev) je bezopasna')
t.check(r_(LI, 'idss_pv_podnesi', p_godina=G, p_mjesec=M, p_revizija=REV, p_zahtjev=str(uuid.uuid4())).get('kod') == 'STATUS', 'druga predaja podnesenog izvještaja odbijena')
t.check(r_(LI, 'idss_pv_spremi_nacrt', p_godina=G, p_mjesec=M, p_sadrzaj=J({}), p_revizija=REV, p_zahtjev=None).get('kod') == 'ZAKLJUCANO', 'podnesen izvještaj se ne može tiho mijenjati')
t.check(sql(f"select count(*) from lider.izvjestaj_snimci") == '1', 'snimak predaje #1')
iz = r_(DI, 'idss_pv_izvjestaj', p_godina=G, p_mjesec=M)
t.check(iz.get('ok') and iz['izvjestaj']['status'] == 'podnesen' and len(iz['snimci']) == 1, 'direktor vidi podnesen izvještaj i snimak')

# ---------- vraćanje ----------
t.check(r_(DI, 'idss_pv_vrati', p_godina=G, p_mjesec=M, p_napomena='ok').get('kod') == 'PARAMETAR', 'vraćanje bez obrazloženja odbijeno')
v = r_(DI, 'idss_pv_vrati', p_godina=G, p_mjesec=M, p_napomena='Dopunite cjelinu E konkretnim rokovima.')
t.check(v.get('ok') and v.get('rok_dopune'), 'direktor vraća na doradu (rok dopune)', v)
iz = r_(LI, 'idss_pv_izvjestaj', p_godina=G, p_mjesec=M)['izvjestaj']
t.check(iz['status'] == 'vracen' and 'rokovima' in iz['direktor_napomena'], 'lider vidi vraćen izvještaj i napomenu')
t.check(r_(DI, 'idss_pv_odobri', p_godina=G, p_mjesec=M, p_ocjena=8).get('kod') == 'STATUS', 'vraćen izvještaj se ne može odobriti')

s = potpun_sadrzaj(); s['E'][0]['rok'] = '2027-01-31'
n = r_(LI, 'idss_pv_spremi_nacrt', p_godina=G, p_mjesec=M, p_sadrzaj=J(s), p_revizija=iz['revizija'], p_zahtjev=str(uuid.uuid4()))
t.check(n.get('ok'), 'dorada sačuvana')
pd = r_(LI, 'idss_pv_podnesi', p_godina=G, p_mjesec=M, p_revizija=n['revizija'], p_zahtjev=str(uuid.uuid4()))
t.check(pd.get('ok') and pd['ciklus'] == 2, 'ponovna predaja (ciklus 2)', pd)
t.check(sql("select count(*) from lider.izvjestaj_snimci") == '2', 'dva nepromjenjiva snimka')
t.check(sql("select sadrzaj->'E'->0->>'rok' from lider.izvjestaj_snimci where ciklus = 1") == '2027-02-01', 'snimak #1 čuva prvobitni sadržaj')

# ---------- odobrenje i zaključavanje ----------
t.check(r_(DI, 'idss_pv_odobri', p_godina=G, p_mjesec=M, p_ocjena=11).get('kod') == 'PARAMETAR', 'ocjena izvan 0–10 odbijena')
t.check(r_(DI, 'idss_pv_zakljucaj', p_godina=G, p_mjesec=M).get('kod') == 'STATUS', 'neodobren period se ne zaključava')
t.check(r_(DI, 'idss_pv_odobri', p_godina=G, p_mjesec=M, p_ocjena=8).get('ok'), 'direktor odobrava (ocjena 8)')
t.check(r_(DI, 'idss_pv_zakljucaj', p_godina=G, p_mjesec=M).get('ok'), 'direktor zaključava period')
t.check(sql("select status||'/'||direktor_ocjena||'/'||ciklus from lider.izvjestaji") == 'zakljucan/8/2', 'konačno stanje: zaključan, ocjena 8, ciklus 2')
t.check(r_(LI, 'idss_pv_spremi_nacrt', p_godina=G, p_mjesec=M, p_sadrzaj=J({}), p_revizija=None, p_zahtjev=None).get('kod') == 'ZAKLJUCANO', 'zaključan period se ne mijenja')
trag = sql("select string_agg(akcija, ',' order by id) from lider.revizorski_trag where entitet = 'izvjestaj'")
t.check(trag.count('PODNESENO') == 2 and trag.count('VRACENO') == 1 and trag.endswith('ODOBRENO,ZAKLJUCANO'), 'revizorski trag cijelog toka', trag)

# ---------- predaja poslije roka ----------
n = r_(LI, 'idss_pv_spremi_nacrt', p_godina=GK, p_mjesec=MK, p_sadrzaj=J(potpun_sadrzaj()), p_revizija=None, p_zahtjev=None)
pd = r_(LI, 'idss_pv_podnesi', p_godina=GK, p_mjesec=MK, p_revizija=n.get('revizija'), p_zahtjev=None)
t.check(pd.get('ok') and pd['na_vrijeme'] is False, 'predaja poslije roka označena', pd)

# ---------- registri ----------
a = r_(LI, 'idss_pv_registar_upis', p_tabela='aktivnosti', p_podatak=J({'godina': G, 'mjesec': M, 'ustanova': 'IDSS', 'vrsta': 'OPAZANJE', 'naslov': 'Sintetičko opažanje nastave'}))
t.check(a.get('ok') and a.get('id'), 'lider upisuje aktivnost', a)
for tab, pod in [('mentorske_sesije', {'datum': '2027-01-10', 'trajanje_min': 45, 'tema': 'Sintetička tema mentorstva'}),
                 ('radionice', {'datum': '2027-01-12', 'tema': 'Sintetička radionica'}),
                 ('potencijali', {'oznaka': 'P-01', 'domen': 'Matematika', 'cilj': 'Sintetički cilj razvoja'}),
                 ('tranzicije_koraci', {'tranzicija': 'IX_SREDNJA', 'naziv': 'Sintetički korak', 'godina': 2027}),
                 ('preporuke', {'oblast': 'Nastava', 'izvor_fakat': 'Sintetička činjenica', 'opis_potrebe': 'Potreba', 'mjera': 'Mjera', 'odgovorna': 'Lider'}),
                 ('rizici', {'opis': 'Sintetički rizik', 'kategorija': 'HITNO'}),
                 ('pregledi', {'vrsta': 'D30', 'datum': '2027-02-03'})]:
    r = r_(LI, 'idss_pv_registar_upis', p_tabela=tab, p_podatak=J(pod))
    t.check(r.get('ok'), f'lider upisuje: {tab}', r)
    for ko, sub in (('lider', LI), ('direktor', DI)):
        rr = r_(sub, 'idss_pv_registar', p_tabela=tab, p_godina=None, p_mjesec=None)
        t.check(rr.get('ok') and len(rr['podaci']) == 1, f'{ko} čita registar {tab}')
t.check(r_(LI, 'idss_pv_registar', p_tabela='aktivnosti', p_godina=G, p_mjesec=M)['podaci'][0]['naslov'] == 'Sintetičko opažanje nastave', 'filter registra po mjesecu')
t.check(r_(LI, 'idss_pv_registar_brisi', p_tabela='aktivnosti', p_id=a['id'], p_razlog='').get('kod') == 'PARAMETAR', 'brisanje bez razloga odbijeno')
t.check(r_(LI, 'idss_pv_registar_brisi', p_tabela='aktivnosti', p_id=a['id'], p_razlog='Sintetički test brisanja').get('ok'), 'lider briše uz razlog')
t.check(sql("select count(*) from lider.revizorski_trag where akcija = 'BRISANJE'") == '1', 'brisanje u revizorskom tragu')

# ---------- KPI na početnoj (odluka D1a) ----------
for kod, ust, st, zn in [('OPAZANJA', 'IDSS', 2, 'OK'), ('IZVJESTAJ_NA_VRIJEME', 'ZAJEDNICKO', 1, 'OK'), ('KONSULTACIJE', 'IMH', None, 'N/A')]:
    r = r_(LI, 'idss_pv_registar_upis', p_tabela='kpi_rezultati', p_podatak=J({'kod': kod, 'ustanova': ust, 'godina': 2027, 'mjesec': 2, 'stvarno': st, 'znak': zn}))
    t.check(r.get('ok'), f'KPI upis {kod}/{ust}', r)
for ko, sub in (('lider', LI), ('direktor', DI)):
    k = r_(sub, 'idss_pv_pocetna', p_godina=2027, p_mjesec=2)['podaci']['kpi']
    t.check(k['ukupno'] == 75, f'{ko}: ukupni KPI 75 % (2 od 4 i predaja na vrijeme; N/A van obračuna)', k.get('ukupno'))
r = r_(LI, 'idss_pv_registar_upis', p_tabela='kpi_rezultati', p_podatak=J({'kod': 'OPAZANJA', 'ustanova': 'IMH', 'godina': 2027, 'mjesec': 2, 'stvarno': 8, 'znak': 'OK'}))
k = r_(LI, 'idss_pv_pocetna', p_godina=2027, p_mjesec=2)['podaci']['kpi']
t.check(k['ukupno'] == 83, 'premašen cilj (8 od 4) podiže ukupno, ne spušta ga', k.get('ukupno'))

# ---------- direktor: sva prava (odluka 05.12.2026., 006) ----------
b = r_(LI, 'idss_pv_registar_upis', p_tabela='aktivnosti', p_podatak=J({'godina': 2027, 'mjesec': 3, 'ustanova': 'IMH', 'naslov': 'Liderova sintetička aktivnost'}))
d = r_(DI, 'idss_pv_registar_upis', p_tabela='aktivnosti', p_podatak=J({'godina': 2027, 'mjesec': 3, 'ustanova': 'IDSS', 'naslov': 'Direktorova sintetička aktivnost'}))
t.check(d.get('ok') and d.get('id'), 'direktor upisuje u registar', d)
t.check(r_(DI, 'idss_pv_registar_upis', p_tabela='rizici', p_podatak=J({'opis': 'Direktorov sintetički rizik', 'kategorija': 'PRIORITETNO'})).get('ok'), 'direktor upisuje rizik')
t.check(r_(LI, 'idss_pv_registar_brisi', p_tabela='aktivnosti', p_id=d['id'], p_razlog='Lider pokušava obrisati tuđi zapis').get('kod') == 'NE_POSTOJI', 'lider i dalje briše samo svoje zapise')
t.check(r_(DI, 'idss_pv_registar_brisi', p_tabela='aktivnosti', p_id=b['id'], p_razlog='Direktor briše liderov zapis').get('ok'), 'direktor briše bilo koji zapis (uz razlog)')
t.check(sql(f"select count(*) from lider.revizorski_trag where akcija = 'BRISANJE' and aktor_id = '{DI}'") == '1', 'direktorovo brisanje je u revizorskom tragu s njegovim identitetom')
GD, MD = 2027, 4
n = r_(DI, 'idss_pv_spremi_nacrt', p_godina=GD, p_mjesec=MD, p_sadrzaj=J(potpun_sadrzaj()), p_revizija=None, p_zahtjev=str(uuid.uuid4()))
t.check(n.get('ok') and n['revizija'] == 1, 'direktor sprema nacrt izvještaja', n)
p_ = r_(DI, 'idss_pv_podnesi', p_godina=GD, p_mjesec=MD, p_revizija=1, p_zahtjev=str(uuid.uuid4()))
t.check(p_.get('ok') and p_.get('ciklus') == 1, 'direktor podnosi izvještaj', p_)
t.check(sql(f"select count(*) from lider.revizorski_trag where akcija = 'PODNESENO' and aktor_id = '{DI}'") == '1', 'direktorova predaja je u revizorskom tragu')
t.check(r_(DI, 'idss_pv_odobri', p_godina=GD, p_mjesec=MD, p_ocjena=9).get('ok') and r_(DI, 'idss_pv_zakljucaj', p_godina=GD, p_mjesec=MD).get('ok'),
        'direktor odobrava i zaključava')
t.check(r_(LI, 'idss_pv_vrati', p_godina=G, p_mjesec=M, p_napomena='Lider pokušava vratiti').get('kod') == 'NEOVLASTEN', 'lider i dalje ne odobrava, ne vraća i ne zaključava')

sys.exit(1 if t.kraj('30_tok') else 0)
