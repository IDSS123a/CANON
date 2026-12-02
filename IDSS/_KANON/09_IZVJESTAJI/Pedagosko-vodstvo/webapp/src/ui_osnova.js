/* =====================================================================
   UI OSNOVA — prijava, okvir, navigacija, početna, kalendar, arhiva, admin.
   ===================================================================== */
const UI = (() => {
  'use strict';
  const app = () => document.getElementById('aplikacija');
  const stanje = {
    profil: null, postavke: {}, kpiDef: [],
    godina: null, mjesec: null,
    kabinet: null,         // aktivni ekran
    pocetnaCache: null
  };

  /* ---------- pomoćne funkcije prikaza ---------- */
  function el(oznaka, atributi, ...djeca) {
    const e = document.createElement(oznaka);
    for (const [k, v] of Object.entries(atributi || {})) {
      if (k === 'klasa') e.className = v;
      else if (k === 'tekst') e.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    for (const d of djeca) if (d != null) e.appendChild(typeof d === 'string' ? document.createTextNode(d) : d);
    return e;
  }
  function cip(status, tekst) { return el('span', { klasa: 'cip ' + status, tekst }); }
  function poruka(kontejner, tip, tekst) {
    const p = el('div', { klasa: 'poruka ' + tip, role: 'alert', tekst });
    kontejner.prepend(p);
    setTimeout(() => p.remove(), 6000);
  }
  function trenutniPeriod() {
    const sada = new Date();
    stanje.godina = stanje.godina || sada.getFullYear();
    stanje.mjesec = stanje.mjesec || sada.getMonth() + 1;
  }
  function odabirPerioda(OnChange) {
    const g = el('select', { 'aria-label': 'Godina' }, ...[2025, 2026, 2027, 2028].map(y => el('option', { value: y, tekst: y })));
    const m = el('select', { 'aria-label': 'Mjesec' }, ...L.MJESECI.map((n, i) => el('option', { value: i + 1, tekst: n })));
    g.value = stanje.godina; m.value = stanje.mjesec;
    g.addEventListener('change', () => { stanje.godina = +g.value; OnChange(); });
    m.addEventListener('change', () => { stanje.mjesec = +m.value; OnChange(); });
    return el('div', { klasa: 'dugmad', style: 'align-items:center' }, g, m);
  }

  /* ---------- PRIJAVA ---------- */
  function ekranPrijava(greska) {
    const greskaOkvir = el('div');
    const forma = el('form', { onsubmit: async ev => {
      ev.preventDefault();
      const email = document.getElementById('prijava-email').value.trim();
      const lozinka = document.getElementById('prijava-lozinka').value;
      if (!email || !lozinka) { greskaOkvir.innerHTML = ''; poruka(greskaOkvir, 'greska', 'Unesite e-poštu i lozinku.'); return; }
      if (Api.jeDemo()) {
        Api.postaviDemoUlogu(/direktor/i.test(email) ? 'direktor' : 'lider');
        Api.Demo.prijava(email).then(r => { if (r.ok) nakonPrijave(r); else { greskaOkvir.innerHTML = ''; poruka(greskaOkvir, 'greska', r.poruka); } });
        return;
      }
      if (!Api.konfigurisano()) { greskaOkvir.innerHTML = ''; poruka(greskaOkvir, 'greska', 'Unesite adresu Supabase projekta i javni (anon) ključ u postavkama veze.'); return; }
      const r = await Api.prijava(email, lozinka);
      if (r.ok) nakonPrijave(r); else { greskaOkvir.innerHTML = ''; poruka(greskaOkvir, 'greska', r.poruka); }
    }},
      el('label', { klasa: 'obavezno', tekst: 'E-pošta' }),
      el('input', { id: 'prijava-email', type: 'email', autocomplete: 'username', required: true }),
      el('label', { klasa: 'obavezno', tekst: 'Lozinka' }),
      el('input', { id: 'prijava-lozinka', type: 'password', autocomplete: 'current-password', required: true }),
      greskaOkvir,
      el('div', { klasa: 'dugmad' }, el('button', { klasa: 'dugme', type: 'submit', tekst: 'Prijava' }))
    );

    const postavke = el('details', {},
      el('summary', { tekst: 'Postavke veze sa Supabase-om' }),
      el('label', { tekst: 'Adresa projekta (https://<ref>.supabase.co)' }),
      el('input', { id: 'cfg-url', placeholder: 'https://xxxx.supabase.co' }),
      el('label', { tekst: 'Javni (anon/publishable) ključ — nikad service_role' }),
      el('input', { id: 'cfg-kljuc', type: 'password', placeholder: 'ey...' }),
      el('div', { klasa: 'dugmad' }, el('button', { klasa: 'dugme sporedno', type: 'button', tekst: 'Sačuvaj vezu', onclick: () => {
        const url = document.getElementById('cfg-url').value.trim();
        const kljuc = document.getElementById('cfg-kljuc').value.trim();
        try { localStorage.setItem('pv_cfg', JSON.stringify({ url, kljuc })); } catch (e) {}
        Api.postavi({ url, kljuc });
        greskaOkvir.innerHTML = ''; poruka(greskaOkvir, 'uspjeh', 'Veza je sačuvana u ovom pregledniku.');
      }}))
    );

    app().replaceChildren(el('div', { klasa: 'prijava' },
      el('div', { klasa: 'prijava-kartica' },
        el('div', { klasa: 'prijava-logo' }, el('img', { src: 'https://idss.edu.ba/wp-content/uploads/2024/03/logo_white.png', alt: 'IDSS', height: '52', onerror: e => { e.target.style.display = 'none'; } })),
        el('h1', { tekst: 'Pedagoško vodstvo · IDSS i IMH' }),
        el('p', { klasa: 'podnaslov', tekst: 'Mjesečno izvještavanje i praćenje pedagoškog statusa', style: 'text-align:center' }),
        el('div', { klasa: 'karton-lidera' },
          el('img', { src: PROFIL_LIDER.foto, alt: PROFIL_LIDER.ime, width: '84', height: '84' }),
          el('div', {},
            el('b', { tekst: PROFIL_LIDER.ime }),
            el('span', { tekst: PROFIL_LIDER.titula }),
            el('span', { tekst: PROFIL_LIDER.funkcija }),
            el('span', { tekst: 'E-pošta: ' + PROFIL_LIDER.email }),
            el('span', { tekst: 'Početak mandata: ' + L.prikazDatum(PROFIL_LIDER.datum_pocetka) }))),
        el('div', { klasa: 'demo-traka' },
          el('button', { type: 'button', onclick: () => { Api.koristi('demo'); Api.postaviDemoUlogu('lider'); Api.Demo.prijava('lider@demo').then(nakonPrijave); }, tekst: 'Uđi kao lider (demo podaci)' }),
          el('button', { type: 'button', onclick: () => { Api.koristi('demo'); Api.postaviDemoUlogu('direktor'); Api.Demo.prijava('direktor@demo').then(nakonPrijave); }, tekst: 'Uđi kao direktor (demo podaci)' })
        ),
        el('div', { klasa: 'bilten-demo', tekst: 'Demo režim koristi SINTETIČKE podatke (ostaju samo u pregledniku).' }),
        forma, postavke
      )
    ));
    try {
      const cfg = JSON.parse(localStorage.getItem('pv_cfg') || 'null');
      if (cfg) { Api.postavi(cfg); const u = document.getElementById('cfg-url'), k = document.getElementById('cfg-kljuc'); if (u) u.value = cfg.url || ''; if (k) k.value = cfg.kljuc || ''; }
    } catch (e) {}
    if (greska) { greskaOkvir.innerHTML = ''; poruka(greskaOkvir, 'greska', greska); }
  }

  async function nakonPrijave(profilOdgovor) {
    stanje.profil = profilOdgovor.profil;
    stanje.postavke = profilOdgovor.postavke || {};
    stanje.kpiDef = profilOdgovor.kpi_definicije || [];
    trenutniPeriod();
    idi('pocetna');
  }

  /* ---------- OKVIR + NAVIGACIJA ---------- */
  const NAVIGACIJA = [
    { kod: 'pocetna', t: 'Početna', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'izvjestaj', t: 'Mjesečni izvještaj', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'idss', t: 'IDSS', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'imh', t: 'IMH', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'harmonizacija', t: 'Ukupni status i harmonizacija', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'mentorstvo', t: 'Mentorstvo', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'radionice', t: 'Radionice i razvoj', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'potencijali', t: 'Razvoj potencijala', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'tranzicije', t: 'Tranzicije', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'preporuke', t: 'Preporuke i mjere', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'rizici', t: 'Rizici', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'kalendar', t: 'Kalendar', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'arhiva', t: 'Arhiva izvještaja', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'pregledi', t: 'Pregledi 30/90/180', uloge: ['lider', 'direktor', 'admin'] },
    { kod: 'admin', t: 'Administracija', uloge: ['admin', 'lider'] }
  ];
  function okvir() {
    const nav = el('nav', { 'aria-label': 'Glavna navigacija' },
      ...NAVIGACIJA.filter(n => n.uloge.includes(stanje.profil.uloga)).map(n =>
        el('button', { tekst: n.t, onclick: () => idi(n.kod), 'aria-current': stanje.kabinet === n.kod ? 'page' : null })));
    app().replaceChildren(el('div', { klasa: 'okvir' },
      el('aside', { klasa: 'sbar' },
        el('div', { klasa: 'logo' }, 'IDSS · Pedagoško vodstvo', el('small', { tekst: 'Amina Habul — IDSS i IMH' })),
        nav,
        el('div', { klasa: 'korisnik' },
          el('b', { tekst: stanje.profil.ime || '' }),
          el('span', { tekst: 'Uloga: ' + stanje.profil.uloga }),
          el('div', { klasa: 'dugmad', style: 'margin-top:.5rem' },
            el('button', { klasa: 'mali-dugme', tekst: 'Odjava', onclick: () => { Api.odjava(); ekranPrijava(); } }),
            el('button', { klasa: 'mali-dugme', tekst: 'Štampa', onclick: () => window.print() })))
      ),
      el('main', { klasa: 'glavni', id: 'glavni' })
    ));
  }
  function idi(kabinet) {
    stanje.kabinet = kabinet;
    okvir();
    const glavni = document.getElementById('glavni');
    const ekrani = { pocetna: ekranPocetna, izvjestaj: ekranIzvjestaj, idss: () => Moduli.ekranUstanova('IDSS'), imh: () => Moduli.ekranUstanova('IMH'),
      harmonizacija: Moduli.ekranHarmonizacija, mentorstvo: Moduli.ekranMentorstvo, radionice: Moduli.ekranRadionice,
      potencijali: Moduli.ekranPotencijali, tranzicije: Moduli.ekranTranzicije, preporuke: Moduli.ekranPreporuke,
      rizici: Moduli.ekranRizici, kalendar: ekranKalendar, arhiva: ekranArhiva, pregledi: Moduli.ekranPregledi, admin: ekranAdmin };
    ekrani[kabinet](glavni).catch(g => { glavni.replaceChildren(el('div', { klasa: 'poruka greska', tekst: (g && g.poruka) || 'Došlo je do greške pri učitavanju ekrana.' })); });
  }

  /* ---------- POČETNA ---------- */
  async function ekranPocetna(glavni) {
    trenutniPeriod();
    const r = await Api.pocetna(stanje.godina, stanje.mjesec);
    if (!r.ok) throw r;
    const d = r.podaci;
    const statusIzv = d.izvjestaj ? L.STATUS_IZV[d.izvjestaj.status] : null;
    const dana = danaDo(d.rok_podnosenja);
    const kpi = d.kpi || { stavke: [], ukupno: null, kritican_propust: false, prag_zeleno: 80, prag_zuto: 50 };
    const sp = statusProcenta(kpi.ukupno, kpi.prag_zeleno, kpi.prag_zuto);

    const kpiKartice = el('div', { klasa: 'mreza dva' },
      el('div', { klasa: 'kpi-kartica' },
        el('div', { klasa: 'podnaslov', tekst: 'Ukupna realizacija (primjenjivi KPI-jevi)' }),
        el('div', { klasa: 'v', tekst: kpi.ukupno === null || kpi.ukupno === undefined ? 'Nije dostupno' : kpi.ukupno + ' %' }),
        el('div', {}, cip(sp.c, sp.t)),
        kpi.kritican_propust ? el('div', { klasa: 'upozorenje', tekst: 'SAFETY & COMPLIANCE OVERRIDE: postoji kritičan propust (zaštita djece / sigurnost / usklađenost). Ukupni procenat ga ne može kompenzirati — odmah postupiti i eskalirati.' }) : null
      ),
      el('div', { klasa: 'kpi-kartica' },
        el('div', { klasa: 'podnaslov', tekst: 'Aktivnosti — planirano / realizovano' }),
        el('div', { klasa: 'v', tekst: `${d.aktivnosti.IDSS_real + d.aktivnosti.IMH_real + d.aktivnosti.ZAJEDNICKO_real}` }),
        el('div', { klasa: 'podnaslov', tekst: `IDSS: ${d.aktivnosti.IDSS_real} real. / ${d.aktivnosti.IDSS_plan} plan. · IMH: ${d.aktivnosti.IMH_real} real. / ${d.aktivnosti.IMH_plan} plan.` })
      )
    );

    const kpiTabela = el('table', { klasa: 'tabela' },
      el('thead', {}, el('tr', {}, el('th', { tekst: 'KPI' }), el('th', { tekst: 'Ustanova' }), el('th', { tekst: 'Vrijednost' }), el('th', { tekst: 'Ostvarenje' }), el('th', { tekst: 'Status' }))),
      el('tbody', {}, ...kpi.stavke.map(s => {
        const st = L.statusProcenta(s.procent, kpi.prag_zeleno, kpi.prag_zuto);
        const def = stanje.kpiDef.find(x => x.kod === s.kod && x.ustanova === s.ustanova);
        return el('tr', {},
          el('td', { tekst: (def && def.naziv) || s.kod }),
          el('td', { tekst: L.USTANOVAX[s.ustanova] || s.ustanova }),
          el('td', { tekst: s.znak !== 'OK' ? L.znakTekst(s.znak) : (s.stvarno ?? '') }),
          el('td', { klasa: 'ucinak', tekst: s.procent === null ? '—' : Math.round(s.procent) + ' %' }),
          el('td', {}, cip(st.c, st.t)));
      }))
    );

    const upozorenja = el('div');
    if (d.rizici.zastita > 0) upozorenja.append(el('div', { klasa: 'upozorenje', tekst: `Zaštita djeteta / zakonska usklađenost: ${d.rizici.zastita} otvorenih. Postupa se ODMAH prema važećem protokolu — ne čeka se mjesečni izvještaj.` }));
    if (d.rizici.hitno > 0) upozorenja.append(el('div', { klasa: 'upozorenje', tekst: `Hitnih rizika: ${d.rizici.hitno}. Neposredno postupanje i obavještavanje nadležnih osoba.` }));
    if (dana !== null && dana <= 5 && (!d.izvjestaj || ['nacrt', 'vracen'].includes(d.izvjestaj.status)))
      upozorenja.append(el('div', { klasa: 'upozorenje zuto', tekst: `Rok predaje mjesečnog izvještaja: ${L.prikazDatum(d.rok_podnosenja)} (za ${dana} dana).` }));

    glavni.replaceChildren(
      el('div', { klasa: 'zaglavlje' },
        el('h1', { tekst: `Početna — ${L.MJESECI[stanje.mjesec - 1]} ${stanje.godina}` }),
        Api.jeDemo() ? el('span', { klasa: 'bilten-demo', tekst: 'DEMO — sintetički podaci' }) : null,
        odabirPerioda(() => idi('pocetna'))
      ),
      upozorenja,
      el('div', { klasa: 'panel' },
        el('h2', { tekst: 'Mjesečni izvještaj' }),
        d.izvjestaj
          ? el('div', {}, el('p', {}, 'Status: ', cip(statusIzv.c, statusIzv.t), d.izvjestaj.na_vrijeme === false ? el('span', { tekst: ' · predano POSLIJE roka' }) : null),
              d.izvjestaj.direktor_napomena ? el('p', { tekst: 'Napomena direktora: ' + d.izvjestaj.direktor_napomena }) : null,
              el('div', { klasa: 'dugmad' }, el('button', { klasa: 'dugme sporedno', tekst: 'Otvori izvještaj', onclick: () => idi('izvjestaj') })))
          : el('div', {}, el('p', { tekst: 'Izvještaj za period još nije kreiran.' }),
              el('div', { klasa: 'dugmad' }, el('button', { klasa: 'dugme', tekst: 'Kreiraj izvještaj', onclick: () => idi('izvjestaj') })))
      ),
      kpiKartice,
      el('div', { klasa: 'panel' }, el('h2', { tekst: 'KPI sažetak' }), kpiTabela),
      el('div', { klasa: 'mreza dva' },
        el('div', { klasa: 'panel' }, el('h2', { tekst: 'Preporuke i mjere' }),
          el('ul', {},
            el('li', { tekst: `Otvorene: ${d.preporuke.otvorene}` }),
            el('li', { tekst: `Čekaju odluku uprave: ${d.preporuke.ceka_odluku}` }),
            el('li', { tekst: `Istekao rok (nezatvorene): ${d.preporuke.istekao_rok}` })),
          el('div', { klasa: 'dugmad' }, el('button', { klasa: 'mali-dugme', tekst: 'Otvori registar', onclick: () => idi('preporuke') }))),
        el('div', { klasa: 'panel' }, el('h2', { tekst: 'Rizici' }),
          el('ul', {},
            el('li', { tekst: `Hitno: ${d.rizici.hitno}` }),
            el('li', { tekst: `Zaštita djeteta: ${d.rizici.zastita}` }),
            el('li', { tekst: `Prioritetno: ${d.rizici.prioritetno}` })),
          el('div', { klasa: 'dugmad' }, el('button', { klasa: 'mali-dugme', tekst: 'Otvori registar', onclick: () => idi('rizici') })))
      ),
      el('div', { klasa: 'panel' }, el('h2', { tekst: 'Formalni pregledi mandata' }),
        d.pregledi && d.pregledi.length
          ? el('ul', {}, ...d.pregledi.map(p => el('li', { tekst: `${p.vrsta}: ${L.prikazDatum(p.datum)}` })))
          : el('p', { klasa: 'prazno', tekst: 'Pregledi 30/90/180 dana još nisu zavedeni.' }),
        el('div', { klasa: 'dugmad' }, el('button', { klasa: 'mali-dugme', tekst: 'Pregledi', onclick: () => idi('pregledi') })))
    );
  }

  /* ---------- KALENDAR ---------- */
  async function ekranKalendar(glavni) {
    trenutniPeriod();
    const [akt, sesije, rad, prep] = await Promise.all([
      Api.izvjestaj(stanje.godina, stanje.mjesec),
      Api.registar('mentorske_sesije'),
      Api.registar('radionice'),
      Api.registar('preporuke')
    ]);
    const aktivnosti = (akt.ok ? akt.aktivnosti : []);
    const g = stanje.godina, m = stanje.mjesec;
    const prvi = new Date(g, m - 1, 1);
    const pocetak = new Date(prvi); pocetak.setDate(1 - ((prvi.getDay() + 6) % 7));
    const neradni = [];
    const rok = L.rokPodnosenja(g, m, stanje.postavke.rok_dan_sljedeceg_mjeseca || 5, neradni);
    const dani = [];
    for (let i = 0; i < 42; i++) { const d = new Date(pocetak); d.setDate(pocetak.getDate() + i); dani.push(d); }
    function poDatumu(datum) { return L.iso(noviDatum(datum)) === L.iso(noviDatum(datum)); }
    const celije = dani.map(d => {
      const di = L.iso(d);
      const uMjesecu = d.getMonth() === m - 1;
      if (!uMjesecu) return el('div', { klasa: 'kal-dan', style: 'opacity:.35' }, el('div', { klasa: 'n', tekst: d.getDate() }));
      const stavke = [];
      for (const a of aktivnosti) if (a.datum && L.iso(L.noviDatum(a.datum)) === di)
        stavke.push(el('div', { klasa: 'stavka ' + (a.planirano ? 'plan' : 'real'), tekst: (a.planirano ? 'Plan: ' : '') + a.naslov }));
      for (const s of (sesije.podaci || [])) if (s.datum && L.iso(L.noviDatum(s.datum)) === di)
        stavke.push(el('div', { klasa: 'stavka plan', tekst: 'Mentorstvo: ' + (L.OSOBE[s.osoba] || {}).t }));
      for (const rr of (rad.podaci || [])) if (rr.datum && L.iso(L.noviDatum(rr.datum)) === di)
        stavke.push(el('div', { klasa: 'stavka real', tekst: 'Radionica: ' + rr.tema }));
      for (const p of (prep.podaci || [])) if (p.rok && L.iso(L.noviDatum(p.rok)) === di)
        stavke.push(el('div', { klasa: 'stavka rok', tekst: 'Rok preporuke: ' + p.oblast }));
      if (di === rok) stavke.push(el('div', { klasa: 'stavka rok', tekst: 'ROK: mjesečni izvještaj' }));
      return el('div', { klasa: 'kal-dan' + (L.danOdmora(d) ? ' vikend' : '') },
        el('div', { klasa: 'n', tekst: d.getDate() }), ...stavke);
    });
    glavni.replaceChildren(
      el('div', { klasa: 'zaglavlje' }, el('h1', { tekst: `Kalendar — ${L.MJESECI[m - 1]} ${g}` }), odabirPerioda(() => idi('kalendar'))),
      el('div', { klasa: 'panel' },
        el('div', { klasa: 'kal-mreza', role: 'grid' },
          ...['Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub', 'Ned'].map(n => el('div', { klasa: 'podnaslov', tekst: n })),
          ...celije))
    );
  }

  /* ---------- ARHIVA ---------- */
  async function ekranArhiva(glavni) {
    const g = stanje.godina;
    const mjeseci = [];
    for (let m = 12; m >= 1; m--) {
      const r = await Api.pocetna(g, m);
      if (r.ok && r.podaci.izvjestaj) mjeseci.push({ m, p: r.podaci });
    }
    const redovi = mjeseci.map(x => {
      const s = L.STATUS_IZV[x.p.izvjestaj.status];
      const kpi = x.p.kpi || {};
      const sp = L.statusProcenta(kpi.ukupno, kpi.prag_zeleno, kpi.prag_zuto);
      return el('tr', {},
        el('td', { tekst: `${L.MJESECI[x.m - 1]} ${g}` }),
        el('td', {}, cip(s.c, s.t)),
        el('td', { tekst: kpi.ukupno === null || kpi.ukupno === undefined ? 'Nije dostupno' : kpi.ukupno + ' %' }),
        el('td', {}, cip(sp.c, sp.t)),
        el('td', { tekst: (kpi.kritican_propust ? 'KRITIČAN PROPUST' : '—') }),
        el('td', {}, el('button', { klasa: 'mali-dugme', tekst: 'Otvori', onclick: () => { stanje.mjesec = x.m; idi('izvjestaj'); } })));
    });
    glavni.replaceChildren(
      el('div', { klasa: 'zaglavlje' }, el('h1', { tekst: 'Arhiva izvještaja — ' + g }),
        el('select', { 'aria-label': 'Godina', onchange: ev => { stanje.godina = +ev.target.value; idi('arhiva'); } },
          ...[2025, 2026, 2027, 2028].map(y => el('option', { value: y, tekst: y })))),
      el('div', { klasa: 'panel' },
        mjeseci.length
          ? el('table', { klasa: 'tabela' },
              el('thead', {}, el('tr', {}, el('th', { tekst: 'Period' }), el('th', { tekst: 'Status' }), el('th', { tekst: 'Ukupna realizacija' }), el('th', { tekst: 'Prag' }), el('th', { tekst: 'Override' }), el('th', { tekst: '' }))),
              el('tbody', {}, ...redovi))
          : el('p', { klasa: 'prazno', tekst: 'Nema predatih izvještaja za odabranu godinu.' }))
    );
  }

  /* ---------- ADMINISTRACIJA ---------- */
  async function ekranAdmin(glavni) {
    const uloga = stanje.profil.uloga;
    const info = el('div', { klasa: 'panel' }, el('h2', { tekst: 'Konfiguracija (samo za admina — u produkciji preko SQL-a)' }),
      el('p', { klasa: 'podnaslov', tekst: `rok_dan_sljedeceg_mjeseca = ${stanje.postavke.rok_dan_sljedeceg_mjeseca || 5} · rok_dopune_radnih_dana = ${stanje.postavke.rok_dopune_radnih_dana || 3} · pragovi = ${stanje.postavke.prag_zeleno || 80}/${stanje.postavke.prag_zuto || 50}` }),
      el('p', { klasa: 'podnaslov', tekst: 'Postavke, profili i neradni dani mijenjaju se u Supabase SQL Editoru (lider.postavke, lider.profili, lider.neradni_dani). Sve izmjene idu u revizorski trag.' }));
    glavni.replaceChildren(
      el('div', { klasa: 'zaglavlje' }, el('h1', { tekst: 'Administracija' }),
        el('span', { klasa: 'cip sivo', tekst: 'Uloga: ' + uloga })),
      info,
      uloga === 'admin' ? null : el('div', { klasa: 'upozorenje zuto', tekst: 'Administracijske funkcije dostupne su samo ovlaštenom administratoru.' })
    );
  }

  /* ---------- start ---------- */
  function pokreni() {
    ekranPrijava();
  }

  return { pokreni, idi, ekranPrijava, stanje, el, cip, poruka, odabirPerioda, trenutniPeriod };
})();
