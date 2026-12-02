/* =====================================================================
   API — jedini sloj koji komunicira sa serverom.
   * SupabaseApi: Auth REST (/auth/v1) + PostgREST RPC (/rest/v1/rpc/idss_pv_*).
     Ishod operacije je UVIJEK u tijelu odgovora ({ok, kod, poruka}), ne u HTTP statusu.
   * DemoApi: lokalna simulacija sa SINTETIČKIM podacima (bez mreže), jasno označena.
   Sve odluke o ulozi i pravima donosi server; klijent ih samo prikazuje.
   ===================================================================== */
const Api = (() => {
  'use strict';
  const MREZA = { ok: false, kod: 'MREZA', poruka: 'Nema veze sa serverom. Provjerite internet i pokušajte ponovo.', mreza: true };
  const ISTEKLO = { ok: false, kod: 'SESIJA_ISTEKLA', poruka: 'Sesija je istekla. Prijavite se ponovo.' };
  let nacin = 'supabase';           // 'supabase' | 'demo'
  let cfg = { url: '', kljuc: '' };
  try { const c = JSON.parse(localStorage.getItem('pv_cfg') || 'null'); if (c) cfg = { url: String(c.url || '').replace(/\/+$/, ''), kljuc: c.kljuc || '' }; } catch (e) {}
  try { if (window.IDSS_CONFIG) { postavi(window.IDSS_CONFIG); } } catch (e) {}
  let sesija = null;                // { access, refresh, istice }
  const SS = (() => { try { return window.sessionStorage; } catch (e) { return null; } })();
  const ssGet = k => { try { return SS && SS.getItem(k); } catch (e) { return null; } };
  const ssSet = (k, v) => { try { SS && (v === null ? SS.removeItem(k) : SS.setItem(k, v)); } catch (e) { /* privatni prozor */ } };

  function postavi(c) { cfg = { url: String(c.url || '').replace(/\/+$/, ''), kljuc: c.kljuc || '' }; }
  const konfigurisano = () => /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg.url) && cfg.kljuc.length > 20;
  const aktivniNacin = () => nacin;

  async function http(putanja, opcije, bezAuth) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 25000);
    try {
      const h = { apikey: cfg.kljuc, 'Content-Type': 'application/json' };
      h.Authorization = 'Bearer ' + ((!bezAuth && sesija) ? sesija.access : cfg.kljuc);
      const r = await fetch(cfg.url + putanja, { ...opcije, headers: { ...h, ...(opcije.headers || {}) }, signal: ctl.signal });
      let tijelo = null; try { tijelo = await r.json(); } catch (e) { /* prazno */ }
      return { status: r.status, tijelo };
    } catch (e) { return null; } finally { clearTimeout(t); }
  }
  async function obnoviToken() {
    if (!sesija || !sesija.refresh) return false;
    const r = await http('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: sesija.refresh }) }, true);
    if (r && r.status === 200 && r.tijelo && r.tijelo.access_token) { spremiSesiju(r.tijelo); return true; }
    return false;
  }
  function spremiSesiju(t) {
    sesija = { access: t.access_token, refresh: t.refresh_token, istice: Date.now() + (t.expires_in || 3600) * 1000 };
    ssSet('pv_sesija', JSON.stringify(sesija));
  }
  async function rpc(ime, args, drugiPut) {
    if (sesija && sesija.istice - Date.now() < 30000 && !drugiPut) { if (!(await obnoviToken())) { sesija = null; ssSet('pv_sesija', null); return ISTEKLO; } }
    const r = await http('/rest/v1/rpc/' + ime, { method: 'POST', body: JSON.stringify(args || {}) });
    if (!r) return MREZA;
    if (r.status === 401 || (r.tijelo && (r.tijelo.code === 'PGRST301' || /JWT/i.test(r.tijelo.message || '')))) {
      if (!drugiPut && await obnoviToken()) return rpc(ime, args, true);
      sesija = null; ssSet('pv_sesija', null); return ISTEKLO;
    }
    if (r.status === 404 || (r.tijelo && r.tijelo.code === 'PGRST202'))
      return { ok: false, kod: 'NIJE_POSTAVLJENO', poruka: 'Baza nije pripremljena: pokrenite SQL datoteke iz mape „supabase“ u Supabase SQL Editoru.' };
    if (r.status === 403 || (r.tijelo && r.tijelo.code === '42501'))
      return { ok: false, kod: 'NEOVLASTEN', poruka: 'Pristup nije dozvoljen.' };
    if (r.status >= 500 || !r.tijelo || typeof r.tijelo.ok !== 'boolean')
      return { ok: false, kod: 'GRESKA_SERVERA', poruka: 'Došlo je do greške na serveru. Pokušajte ponovo.' };
    return r.tijelo;
  }

  /* ---------- Supabase režim ---------- */
  const Supa = {
    postavi(c) { postavi(c); },
    konfigurisano,
    async prijava(email, lozinka) {
      if (!konfigurisano()) return { ok: false, kod: 'KONFIG', poruka: 'Unesite ispravnu adresu Supabase projekta i javni (anon) ključ.' };
      const r = await http('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password: lozinka }) }, true);
      if (!r) return MREZA;
      if (r.status === 400 && r.tijelo && /invalid/i.test(r.tijelo.error_description || r.tijelo.msg || ''))
        return { ok: false, kod: 'PRIJAVA', poruka: 'Neispravna e-pošta ili lozinka.' };
      if (r.status !== 200 || !r.tijelo || !r.tijelo.access_token)
        return { ok: false, kod: 'PRIJAVA', poruka: (r.tijelo && (r.tijelo.error_description || r.tijelo.msg)) || 'Prijava nije uspjela.' };
      spremiSesiju(r.tijelo);
      return this.profil();
    },
    async profil() { return rpc('idss_pv_profil'); },
    async pocetna(g, m) { return rpc('idss_pv_pocetna', { p_godina: g, p_mjesec: m }); },
    async izvjestaj(g, m) { return rpc('idss_pv_izvjestaj', { p_godina: g, p_mjesec: m }); },
    async spremiNacrt(g, m, sadrzaj, revizija, zahtjev) { return rpc('idss_pv_spremi_nacrt', { p_godina: g, p_mjesec: m, p_sadrzaj: sadrzaj, p_revizija: revizija, p_zahtjev: zahtjev }); },
    async podnesi(g, m, revizija, zahtjev) { return rpc('idss_pv_podnesi', { p_godina: g, p_mjesec: m, p_revizija: revizija, p_zahtjev: zahtjev }); },
    async vrati(g, m, napomena) { return rpc('idss_pv_vrati', { p_godina: g, p_mjesec: m, p_napomena: napomena }); },
    async odobri(g, m, ocjena) { return rpc('idss_pv_odobri', { p_godina: g, p_mjesec: m, p_ocjena: ocjena }); },
    async zakljucaj(g, m) { return rpc('idss_pv_zakljucaj', { p_godina: g, p_mjesec: m }); },
    async registar(tabela, g, m) { return rpc('idss_pv_registar', { p_tabela: tabela, p_godina: g ?? null, p_mjesec: m ?? null }); },
    async registarUpis(tabela, podatak) { return rpc('idss_pv_registar_upis', { p_tabela: tabela, p_podatak: podatak }); },
    async registarBrisi(tabela, id, razlog) { return rpc('idss_pv_registar_brisi', { p_tabela: tabela, p_id: id, p_razlog: razlog }); },
    odjava() { sesija = null; ssSet('pv_sesija', null); }
  };

  /* ---------- Demo režim (sintetički podaci u pregledniku) ---------- */
  const LS = 'pv_demo_baza';
  function baza() {
    let b = null;
    try { b = JSON.parse(localStorage.getItem(LS)); } catch (e) { b = null; }
    if (!b) { b = L.demoPodaci(); localStorage.setItem(LS, JSON.stringify(b)); }
    return b;
  }
  function sacuvaj(b) { localStorage.setItem(LS, JSON.stringify(b)); }
  function ugovaraj(ok, kod, poruka, extra) { return Object.assign({ ok, kod, poruka }, extra || {}); }
  function sada() { return new Date().toISOString(); }
  function zahtjevId() { return (crypto && crypto.randomUUID) ? crypto.randomUUID() : 'z-' + Date.now(); }
  function sadrzajIzvjestaja(g, m) {
    const b = baza();
    if (!b.izvjestaji[g]) b.izvjestaji[g] = {};
    if (!b.izvjestaji[g][m]) b.izvjestaji[g][m] = { status: 'nacrt', revizija: 1, ciklus: 0, sadrzaj: {}, posljednji_zahtjev: null, snimci: [] };
    return b.izvjestaji[g][m];
  }

  const Demo = {
    uloga: 'lider',
    postavi() {},
    konfigurisano() { return true; },
    async prijava(email) {
      this.uloga = /direktor/i.test(email || '') ? 'direktor' : 'lider';
      return this.profil();
    },
    async profil() {
      return ugovaraj(true, 'U_REDU', '', {
        profil: { ime: this.uloga === 'direktor' ? 'Direktor (demo)' : 'Amina Habul (demo)', uloga: this.uloga, datum_pocetka: L.iso(new Date(new Date().getFullYear(), 0, 15)) },
        postavke: { rok_dan_sljedeceg_mjeseca: '5', rok_dopune_radnih_dana: '3', prag_zeleno: '80', prag_zuto: '50' },
        kpi_definicije: Object.values(baza().kpi_rezultati).reduce((acc, k) => { acc[k.kod + '|' + k.ustanova] = { kod: k.kod, ustanova: k.ustanova, cilj: k.kod === 'MENTORSKE_SESIJE' ? '≥ 4 mjesečno' : (k.stvarno !== null && k.kod.indexOf('KONSULTACIJE') < 0 ? '≥ 80 %' : '≥ 4 mjesečno'), naziv: k.kod }; return acc; }, {})
      });
    },
    async pocetna(g, m) {
      const b = baza(); const izv = b.izvjestaji[g] && b.izvjestaji[g][m];
      return ugovaraj(true, 'U_REDU', '', { podaci: {
        izvjestaj: izv ? { status: izv.status, rok_podnosenja: L.rokPodnosenja(g, m, 5, b.neradni_dani), na_vrijeme: izv.na_vrijeme, ciklus: izv.ciklus, revizija: izv.revizija, direktor_napomena: izv.direktor_napomena } : null,
        aktivnosti: {
          IDSS_plan: b.aktivnosti.filter(a => a.ustanova === 'IDSS' && a.planirano).length,
          IDSS_real: b.aktivnosti.filter(a => a.ustanova === 'IDSS' && !a.planirano).length,
          IMH_plan: b.aktivnosti.filter(a => a.ustanova === 'IMH' && a.planirano).length,
          IMH_real: b.aktivnosti.filter(a => a.ustanova === 'IMH' && !a.planirano).length,
          ZAJEDNICKO_real: b.aktivnosti.filter(a => a.ustanova === 'ZAJEDNICKO' && !a.planirano).length
        },
        kpi: this.obracun(g, m),
        preporuke: {
          otvorene: b.preporuke.filter(p => ['OTVORENA','U_TOKU','BLOKIRANA'].includes(p.status)).length,
          ceka_odluku: b.preporuke.filter(p => p.status === 'CEKA_ODLUKU').length,
          istekao_rok: b.preporuke.filter(p => p.rok && p.rok < L.iso(new Date()) && !['PROVJERENA_ZATVORENA','OTKAZANA_UZ_RAZLOG'].includes(p.status)).length
        },
        rizici: {
          hitno: b.rizici.filter(r => r.kategorija === 'HITNO' && !['RJESEN','ZATVOREN_UZ_RAZLOG'].includes(r.status)).length,
          zastita: b.rizici.filter(r => r.kategorija === 'ZASTITA_DJETETA' && !['RJESEN','ZATVOREN_UZ_RAZLOG'].includes(r.status)).length,
          prioritetno: b.rizici.filter(r => r.kategorija === 'PRIORITETNO' && !['RJESEN','ZATVOREN_UZ_RAZLOG'].includes(r.status)).length
        },
        rok_podnosenja: L.rokPodnosenja(g, m, 5, b.neradni_dani),
        pregledi: b.pregledi,
        datum_pocetka: null
      } });
    },
    async izvjestaj(g, m) {
      const b = baza(); const izv = sadrzajIzvjestaja(g, m);
      return ugovaraj(true, 'U_REDU', '', {
        izvjestaj: { status: izv.status, revizija: izv.revizija, ciklus: izv.ciklus, sadrzaj: izv.sadrzaj, posljednji_zahtjev: izv.posljednji_zahtjev, podnesen_u: izv.podnesen_u, vracen_u: izv.vracen_u, odobren_u: izv.odobren_u, direktor_napomena: izv.direktor_napomena, rok_podnosenja: L.rokPodnosenja(g, m, 5, b.neradni_dani), rok_dopune: izv.rok_dopune },
        snimci: izv.snimci || [],
        aktivnosti: b.aktivnosti.filter(a => a.godina === g && a.mjesec === m),
        kpi: b.kpi_rezultati.filter(k => k.godina === g && k.mjesec === m)
      });
    },
    async spremiNacrt(g, m, sadrzaj, revizija, zahtjev) {
      const izv = sadrzajIzvjestaja(g, m);
      if (!['nacrt','vracen'].includes(izv.status)) return ugovaraj(false, 'ZAKLJUCANO', 'Izvještaj je predat i ne može se tiho mijenjati.');
      if (revizija !== izv.revizija) return ugovaraj(false, 'ZASTARJELO', 'Nacrt je istovremeno izmijenjen. Osvježite stranicu.');
      if (zahtjev && zahtjev === izv.posljednji_zahtjev) return ugovaraj(true, 'VEC_SAUVANO', 'Zahtjev je već obrađen.', { revizija: izv.revizija });
      izv.sadrzaj = sadrzaj; izv.revizija++; izv.posljednji_zahtjev = zahtjev;
      sacuvaj(baza());
      return ugovaraj(true, 'U_REDU', 'Nacrt je sačuvan.', { revizija: izv.revizija });
    },
    async podnesi(g, m, revizija, zahtjev) {
      const b = baza(); const izv = sadrzajIzvjestaja(g, m);
      if (!['nacrt','vracen'].includes(izv.status)) return ugovaraj(false, 'STATUS', 'Izvještaj nije u stanju za podnošenje.');
      if (revizija !== izv.revizija) return ugovaraj(false, 'ZASTARJELO', 'Sadržaj je promijenjen. Sačuvajte nacrt pa pokušajte ponovo.');
      const f = L.nedostajuObavezna(izv.sadrzaj);
      if (f.length) return ugovaraj(false, 'VALIDACIJA', 'Obavezna polja nisu popunjena.', { polja: f });
      izv.snimci.push({ ciklus: izv.ciklus + 1, snimljeno_u: sada(), sadrzaj: JSON.parse(JSON.stringify(izv.sadrzaj)) });
      izv.status = 'podnesen'; izv.ciklus++; izv.podnesen_u = sada();
      izv.na_vrijeme = (new Date() <= L.noviDatum(L.rokPodnosenja(g, m, 5, b.neradni_dani)));
      izv.posljednji_zahtjev = zahtjev;
      sacuvaj(baza());
      return ugovaraj(true, 'U_REDU', 'Izvještaj je podnesen.', { ciklus: izv.ciklus, na_vrijeme: izv.na_vrijeme });
    },
    async vrati(g, m, napomena) {
      const izv = sadrzajIzvjestaja(g, m);
      if (izv.status !== 'podnesen') return ugovaraj(false, 'STATUS', 'Samo podnesen izvještaj se može vratiti.');
      if (!napomena || napomena.trim().length < 3) return ugovaraj(false, 'PARAMETAR', 'Napomena o vraćanju je obavezna.');
      izv.status = 'vracen'; izv.vracen_u = sada(); izv.direktor_napomena = napomena.trim();
      izv.rok_dopune = L.iso(L.prviRadni(new Date(), baza().neradni_dani)); /* prikaz: 3 radna dana računa server u produkciji */
      sacuvaj(baza());
      return ugovaraj(true, 'U_REDU', 'Izvještaj je vraćen na doradu.', { rok_dopune: izv.rok_dopune });
    },
    async odobri(g, m, ocjena) {
      const izv = sadrzajIzvjestaja(g, m);
      if (izv.status !== 'podnesen') return ugovaraj(false, 'STATUS', 'Samo podnesen izvještaj se može odobriti.');
      izv.status = 'odobren'; izv.odobren_u = sada(); izv.direktor_ocjena = ocjena ?? null;
      sacuvaj(baza());
      return ugovaraj(true, 'U_REDU', 'Izvještaj je odobren.');
    },
    async zakljucaj(g, m) {
      const izv = sadrzajIzvjestaja(g, m);
      if (izv.status !== 'odobren') return ugovaraj(false, 'STATUS', 'Samo odobren izvještaj se može zaključati.');
      izv.status = 'zakljucan';
      sacuvaj(baza());
      return ugovaraj(true, 'U_REDU', 'Period je zaključan.');
    },
    async registar(tabela, g, m) {
      const b = baza(); const dozvoljene = ['aktivnosti','kpi_rezultati','mentorske_sesije','radionice','potencijali','tranzicije_koraci','preporuke','rizici','pregledi'];
      if (!dozvoljene.includes(tabela)) return ugovaraj(false, 'TABELA', 'Nepoznata tabela.');
      let podaci = b[tabela] || [];
      if (['aktivnosti','kpi_rezultati'].includes(tabela) && g) podaci = podaci.filter(x => x.godina === g && x.mjesec === m);
      return ugovaraj(true, '', '', { podaci });
    },
    async registarUpis(tabela, podatak) {
      const b = baza(); const dozvoljene = ['aktivnosti','kpi_rezultati','mentorske_sesije','radionice','potencijali','tranzicije_koraci','preporuke','rizici','pregledi'];
      if (!dozvoljene.includes(tabela)) return ugovaraj(false, 'TABELA', 'Nepoznata tabela.');
      const popis = b[tabela]; const id = podatak.id;
      const postojeci = id ? popis.find(x => x.id === id) : null;
      if (id && !postojeci) return ugovaraj(false, 'NE_POSTOJI', 'Zapis ne postoji.');
      const novi = Object.assign({}, postojeci || {}, podatak);
      if (!novi.id) { novi.id = zahtjevId(); popis.push(novi); }
      Object.assign(postojeci || novi, novi);
      sacuvaj(baza());
      return ugovaraj(true, 'U_REDU', 'Zapis je sačuvan.', { id: novi.id });
    },
    async registarBrisi(tabela, id, razlog) {
      if (!razlog || razlog.trim().length < 3) return ugovaraj(false, 'PARAMETAR', 'Razlog brisanja je obavezan.');
      const b = baza(); const i = (b[tabela] || []).findIndex(x => x.id === id);
      if (i < 0) return ugovaraj(false, 'NE_POSTOJI', 'Zapis ne postoji.');
      b[tabela].splice(i, 1); sacuvaj(baza());
      return ugovaraj(true, 'U_REDU', 'Zapis je obrisan (evidentirano u revizorskom tragu).');
    },
    obracun(g, m) {
      const b = baza(); const rez = b.kpi_rezultati.filter(k => k.godina === g && k.mjesec === m);
      let brojnik = 0, nazivnik = 0, kritican = false;
      const stavke = rez.map(k => {
        let procent = null, naz = null;
        if (k.znak === 'OK' && k.stvarno !== null) {
          if (['PREPORUKE_STATUS','RODITELJSKE_KONSULTACIJE','IZVJESTAJ_NA_VRIJEME'].includes(k.kod)) { procent = Math.min(100, Number(k.stvarno)); naz = 100; }
          else { const cilj = { OPAZANJE: 4, KONSULTACIJE: 4, MENTORSKE_SESIJE: 4, OPAZANJA_RADA_PEDAGOGA: 2, PREVENTIVNE: k.ustanova === 'IMH' ? 2 : 1, RADIONICA_STRUCNO: 1 }[k.kod] || 4; procent = Math.min(100, Number(k.stvarno) / cilj * 100); naz = cilj; }
        }
        if (k.kritican_propust) kritican = true;
        if (procent !== null) { brojnik += procent; nazivnik += naz; }
        return { kod: k.kod, ustanova: k.ustanova, stvarno: k.stvarno, znak: k.znak, procent, nazivnik: naz, kritican_propust: k.kritican_propust, cilj: '' };
      });
      return { stavke, ukupno: nazivnik ? Math.round(brojnik / nazivnik * 100) : null, kritican_propust: kritican, prag_zeleno: 80, prag_zuto: 50 };
    },
    odjava() { this.uloga = 'lider'; }
  };

  let aktivan = Supa;
  function koristi(n) {
    nacin = n;
    aktivan = n === 'demo' ? Demo : Supa;
    if (n === 'demo') Demo.uloga = 'lider';
  }
  function delegat() {
    const p = new Proxy({}, { get: (t, prop) => (...a) => aktivan[prop](...a) });
    return p;
  }

  return {
    Supa, Demo,
    koristi, aktivniNacin,
    postavi: c => { postavi(c); },
    konfigurisano,
    jeDemo: () => nacin === 'demo',
    /* delegacijski pozivi prema aktivnom režimu */
    async prijava(email, lozinka) { return aktivan.prijava(email, lozinka); },
    async profil() { return aktivan.profil(); },
    async pocetna(g, m) { return aktivan.pocetna(g, m); },
    async izvjestaj(g, m) { return aktivan.izvjestaj(g, m); },
    async spremiNacrt(g, m, s, r, z) { return aktivan.spremiNacrt(g, m, s, r, z); },
    async podnesi(g, m, r, z) { return aktivan.podnesi(g, m, r, z); },
    async vrati(g, m, n) { return aktivan.vrati(g, m, n); },
    async odobri(g, m, o) { return aktivan.odobri(g, m, o); },
    async zakljucaj(g, m) { return aktivan.zakljucaj(g, m); },
    async registar(t, g, m) { return aktivan.registar(t, g, m); },
    async registarUpis(t, p) { return aktivan.registarUpis(t, p); },
    async registarBrisi(t, id, r) { return aktivan.registarBrisi(t, id, r); },
    async obracun(g, m) { return aktivan.obracun ? aktivan.obracun(g, m) : null; },
    odjava() { aktivan.odjava(); },
    ulogaDemo: () => Demo.uloga,
    postaviDemoUlogu: u => { Demo.uloga = u; }
  };
})();
