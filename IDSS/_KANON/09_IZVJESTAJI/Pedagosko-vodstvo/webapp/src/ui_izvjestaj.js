/* =====================================================================
   UI IZVJEŠTAJ — mjesečni izvještaj (cjeline A–N), KPI tablica,
   harmonizacijski analitički redovi, predaja / vraćanje / odobrenje.
   ===================================================================== */
(() => {
  'use strict';
  const E = UI.el;

  let izv = null;        // { status, revizija, ciklus, sadrzaj, ... }
  let snimci = [];
  let kpiRez = [];
  let aktivnosti = [];
  let okvirPoruka = null;
  let tajmerSacuvaj = null;

  async function ekranIzvjestaj(glavni) {
    UI.trenutniPeriod();
    const r = await Api.izvjestaj(UI.stanje.godina, UI.stanje.mjesec);
    if (!r.ok) throw r;
    izv = r.izvjestaj || { status: 'nacrt', revizija: 1, ciklus: 0, sadrzaj: {} };
    snimci = r.snimci || [];
    kpiRez = r.kpi || [];
    aktivnosti = r.aktivnosti || [];
    if (!izv.sadrzaj) izv.sadrzaj = {};
    if (!Array.isArray(izv.sadrzaj.E)) izv.sadrzaj.E = [];   // revizija 05.12.2026. (PV-09): ranije se dodani analitički redovi nisu čuvali
    okvirPoruka = E('div');

    glavni.replaceChildren(
      E('div', { klasa: 'zaglavlje' },
        E('h1', { tekst: `Mjesečni izvještaj — ${L.MJESECI[UI.stanje.mjesec - 1]} ${UI.stanje.godina}` }),
        UI.odabirPerioda(() => ekranIzvjestaj(glavni))
      ),
      okvirPoruka,
      osnovniPodaci(),
      akcije(),
      vracenBlok(),
      direktorBlok(),
      ...L.SEKCIJE.map(sek => sekcija(sek)()),   // revizija 05.12.2026. (PV-09): ranije ReferenceError (sekcijaBlok)
      harmonizacijaBlok(),
      kpiBlok(),
      snimciBlok()
    );
  }

  function mozeUredjivati() { return (izv.status === 'nacrt' || izv.status === 'vracen') && UI.stanje.profil.uloga === 'lider'; }
  function jeDirektor() { return UI.stanje.profil.uloga === 'direktor'; }

  function osnovniPodaci() {
    const s = L.STATUS_IZV[izv.status];
    return E('div', { klasa: 'panel' }, E('h2', { tekst: 'A. Osnovni podaci' }),
      E('table', { klasa: 'tabela' }, E('tbody', {},
        red('Izvještajni mjesec', `${L.MJESECI[UI.stanje.mjesec - 1]} ${UI.stanje.godina}`),
        red('Autor', UI.stanje.profil.ime || ''),
        E('tr', {}, E('th', { tekst: 'Status', scope: 'row' }), E('td', {}, UI.cip(s.c, s.t))),
        red('Rok predaje', L.prikazDatum(izv.rok_podnosenja) || '—'),
        izv.rok_dopune ? red('Rok dopune', L.prikazDatum(izv.rok_dopune)) : null,
        izv.podnesen_u ? red('Predan', new Date(izv.podnesen_u).toLocaleString('bs-BA') + (izv.na_vrijeme === false ? ' (poslije roka)' : '')) : null
      ))
    );
  }
  function red(k, v) { return E('tr', {}, E('th', { tekst: k, scope: 'row' }), E('td', {}, v)); }

  function akcije() {
    const dugmad = [];
    if (mozeUredjivati()) {
      dugmad.push(E('button', { klasa: 'dugme sporedno', tekst: 'Sačuvaj nacrt', onclick: () => sacuvaj(true) }));
      dugmad.push(E('button', { klasa: 'dugme', tekst: 'Validiraj i podnesi', onclick: podnesi }));
    }
    if (jeDirektor() && izv.status === 'podnesen') {
      dugmad.push(E('button', { klasa: 'dugme crveno', tekst: 'Vrati na doradu', onclick: vrati }));
      dugmad.push(E('button', { klasa: 'dugme', tekst: 'Odobri', onclick: () => odobri() }));
    }
    if (jeDirektor() && izv.status === 'odobren') {
      dugmad.push(E('button', { klasa: 'dugme zuto', tekst: 'Zaključaj period', onclick: zakljucaj }));
    }
    dugmad.push(E('button', { klasa: 'dugme sporedno', tekst: 'Štampa / PDF', onclick: () => window.print() }));
    if (dugmad.length === 1) return null;
    return E('div', { klasa: 'panel bez-stampe' }, E('div', { klasa: 'dugmad' }, ...dugmad),
      mozeUredjivati() ? E('p', { klasa: 'status-tajma', tekst: 'Nacrt se automatski čuva svakih 30 sekundi.' }) : null);
  }

  function vracenBlok() {
    if (izv.status !== 'vracen' || !izv.direktor_napomena) return null;
    return E('div', { klasa: 'upozorenje' },
      E('b', { tekst: 'Vraćeno na doradu. ' }),
      izv.direktor_napomena,
      izv.rok_dopune ? E('div', { tekst: 'Rok dopune: ' + L.prikazDatum(izv.rok_dopune) }) : null);
  }

  function direktorBlok() {
    if (!jeDirektor() || izv.status !== 'podnesen') return null;
    return E('div', { klasa: 'panel bez-stampe' }, E('h2', { tekst: 'Pregled direktora' }),
      E('label', { tekst: 'Napomena (obavezna pri vraćanju)' }),
      E('textarea', { id: 'dir-napomena', placeholder: 'Razlog vraćanja na doradu...' }),
      E('label', { tekst: 'Ocjena (0–10, neobavezno)' }),
      E('input', { id: 'dir-ocjena', type: 'number', min: '0', max: '10' }));
  }

  /* ---------- sekcije B–N ---------- */
  function sekcija(sek) {
    return () => {
      const sadrzaj = izv.sadrzaj[sek.kod] || (izv.sadrzaj[sek.kod] = {});
      const polja = sek.polja.map(p => {
        const id = `sec-${sek.kod}-${p.k}`;
        const input = p.tip === 'tekst'
          ? E('textarea', { id, rows: '2', 'data-sek': sek.kod, 'data-polje': p.k, oninput: ev => { sadrzaj[p.k] = ev.target.value; planirajCuvanje(); } })
          : E('input', { id, 'data-sek': sek.kod, 'data-polje': p.k, oninput: ev => { sadrzaj[p.k] = ev.target.value; planirajCuvanje(); } });
        input.value = sadrzaj[p.k] || '';
        if (!mozeUredjivati()) { input.readOnly = true; input.disabled = true; input.style.background = '#f6f7f8'; }
        return E('div', { id: 'polje-' + id },
          E('label', { klasa: p.obavezno ? 'obavezno' : '', for: id, tekst: p.n }), input);
      });
      return E('section', { klasa: 'panel', id: 'cjelina-' + sek.kod },
        E('h2', { tekst: `${sek.kod}. ${sek.naziv}` }), E('div', { klasa: 'forma-mreza' }, ...polja));
    };
  }

  /* ---------- E. Harmonizacija — analitički redovi ---------- */
  function harmonizacijaBlok() {
    const redovi = izv.sadrzaj.E || [];
    const kontejner = E('div', { id: 'harm-redovi' });
    function nacrtaj() {
      kontejner.replaceChildren(...redovi.map((r, i) => {
        const celije = L.HARMONIZACIJA_POLJA.map(pk => {
          const t = E('textarea', { rows: '2', 'aria-label': L.HARMONIZACIJA_NAZIVI[pk], oninput: ev => { r[pk] = ev.target.value; planirajCuvanje(); } });
          t.value = r[pk] || '';
          if (!mozeUredjivati()) { t.readOnly = true; t.disabled = true; }
          return E('td', {}, t);
        });
        const brisanje = (mozeUredjivati() ? E('td', {}, E('button', { klasa: 'mali-dugme', tekst: 'Ukloni', onclick: () => { redovi.splice(i, 1); nacrtaj(); planirajCuvanje(); } })) : null);
        return E('tr', {}, ...celije, brisanje);
      }));
      if (!redovi.length) kontejner.append(E('p', { klasa: 'prazno', tekst: 'Nema analitičkih redova. Dodajte red za svaku važnu temu (mandat §5.3.E).' }));
    }
    nacrtaj();
    return E('section', { klasa: 'panel', id: 'cjelina-E' },
      E('h2', { tekst: 'E. Ukupni pedagoški status i harmonizacija IDSS-a i IMH-a' }),
      E('p', { klasa: 'podnaslov', tekst: 'Za svaku važnu temu: Činjenica → Značenje → Potreba → Mjera → Odgovornost → Rok → Provjera.' }),
      E('div', { klasa: 'tabela-scroll', style: 'overflow-x:auto' },
        E('table', { klasa: 'tabela' },
          E('thead', {}, E('tr', {}, ...L.HARMONIZACIJA_POLJA.map(pk => E('th', { tekst: L.HARMONIZACIJA_NAZIVI[pk] })), E('th', { tekst: '' }))),
          E('tbody', {}, kontejner))),
      mozeUredjivati() ? E('div', { klasa: 'dugmad' },
        E('button', { klasa: 'dugme sporedno', tekst: 'Dodaj analitički red', onclick: () => { redovi.push({ c_injenica: '', znacenje: '', potreba: '', mjera: '', odgovornost: '', rok: '', provjera: '' }); nacrtaj(); } })) : null);
  }

  /* ---------- KPI tablica ---------- */
  function kpiBlok() {
    const def = UI.stanje.kpiDef;
    const moze = mozeUredjivati() && UI.stanje.profil.uloga === 'lider';
    const redovi = def.map(d => {
      const rez = kpiRez.find(k => k.kod === d.kod && k.ustanova === d.ustanova);
      return { d, rez };
    }).filter(x => x.d.ustanova !== 'ZAJEDNICKO' || true);
    const telo = redovi.map(({ d, rez }) => {
      const stvarno = E('input', { type: 'number', step: 'any', min: '0', 'aria-label': 'Stvarna vrijednost', oninput: ev => sacuvajKpi(d, rez, { stvarno: ev.target.value === '' ? null : Number(ev.target.value) }) });
      stvarno.value = rez && rez.stvarno !== null && rez.stvarno !== undefined ? rez.stvarno : '';
      const znak = E('select', { 'aria-label': 'Znak', onchange: ev => sacuvajKpi(d, rez, { znak: ev.target.value }) },
        ...['OK', 'N/A', 'MISSING_DATA'].map(z => E('option', { value: z, tekst: L.znakTekst(z) })));
      znak.value = rez ? rez.znak : 'OK';
      const dokaz = E('input', { 'aria-label': 'Dokaz', oninput: ev => sacuvajKpi(d, rez, { dokaz: ev.target.value }) });
      dokaz.value = (rez && rez.dokaz) || '';
      const krit = E('input', { type: 'checkbox', 'aria-label': 'Kritičan propust', onchange: ev => sacuvajKpi(d, rez, { kritican_propust: ev.target.checked }) });
      krit.checked = !!(rez && rez.kritican_propust);
      if (!moze) { [stvarno, znak, dokaz].forEach(x => { x.disabled = true; }); krit.disabled = true; }
      return E('tr', {},
        E('td', {}, E('b', { tekst: d.kod }), E('div', { klasa: 'podnaslov', tekst: d.naziv })),
        E('td', { tekst: L.USTANOVAX[d.ustanova] }),
        E('td', { tekst: d.cilj }),
        E('td', {}, stvarno),
        E('td', {}, znak),
        E('td', {}, dokaz),
        E('td', {}, krit));
    });
    return E('section', { klasa: 'panel', id: 'cjelina-KPI' },
      E('h2', { tekst: 'KPI pregled (verzionirane definicije)' }),
      E('p', { klasa: 'podnaslov', tekst: 'N/A i Nije uneseno se ne računaju kao nula i ne ulaze u nazivnik ukupnog procenta. Kritičan propust (zaštita djece / sigurnost / usklađenost) je direktan neuspjeh nezavisno od procenta.' }),
      E('div', { style: 'overflow-x:auto' },
        E('table', { klasa: 'tabela' },
          E('thead', {}, E('tr', {}, E('th', { tekst: 'KPI' }), E('th', { tekst: 'Ustanova' }), E('th', { tekst: 'Cilj' }), E('th', { tekst: 'Stvarno' }), E('th', { tekst: 'Znak' }), E('th', { tekst: 'Dokaz' }), E('th', { tekst: 'Krit. propust' }))),
          E('tbody', {}, ...telo))),
      moze ? E('p', { klasa: 'status-tajma', tekst: 'Promjene se čuvaju odmah (server).' }) : null);
  }
  async function sacuvajKpi(d, rez, promjene) {
    if (UI.stanje.profil.uloga !== 'lider' || !mozeUredjivati()) return;
    const podatak = Object.assign({
      kod: d.kod, ustanova: d.ustanova,
      godina: UI.stanje.godina, mjesec: UI.stanje.mjesec,
      stvarno: rez ? rez.stvarno : null, znak: rez ? rez.znak : 'OK',
      dokaz: rez ? rez.dokaz : '', razlog: rez ? rez.razlog : '',
      korektivna_mjera: rez ? rez.korektivna_mjera : '', odgovorna: rez ? rez.odgovorna : '',
      rok: rez ? rez.rok : null, kritican_propust: rez ? !!rez.kritican_propust : false,
      id: rez ? rez.id : null
    }, promjene);
    const r = await Api.registarUpis('kpi_rezultati', podatak);
    if (r.ok) {
      if (!rez) kpiRez.push(Object.assign({ id: r.id }, podatak));
      else Object.assign(rez, promjene);
    } else if (okvirPoruka) porukaUI('greska', r.poruka);
  }

  /* ---------- snimci ---------- */
  function snimciBlok() {
    if (!snimci.length) return null;
    return E('div', { klasa: 'panel' }, E('h2', { tekst: 'Historija podnošenja (nepromjenjivi snimci)' }),
      E('ul', {}, ...snimci.map(s => E('li', { tekst: `Predaja #${s.ciklus} — ${new Date(s.snimljeno_u).toLocaleString('bs-BA')}` }))),
      E('p', { klasa: 'podnaslov', tekst: 'Svaki snimak je nepromjenjiv; izmjene nakon predaje imaju revizorski trag.' }));
  }

  /* ---------- akcije ---------- */
  function zahtjev() { return (crypto && crypto.randomUUID) ? crypto.randomUUID() : 'z-' + Date.now(); }
  function planirajCuvanje() {
    if (!mozeUredjivati()) return;
    clearTimeout(tajmerSacuvaj);
    tajmerSacuvaj = setTimeout(() => sacuvaj(false), 800);
  }
  async function sacuvaj(saPorukom) {
    if (!mozeUredjivati()) return;
    const r = await Api.spremiNacrt(UI.stanje.godina, UI.stanje.mjesec, izv.sadrzaj, izv.revizija, zahtjev());
    if (r.ok) {
      izv.revizija = r.revizija;
      if (saPorukom) porukaUI('uspjeh', r.poruka || 'Nacrt je sačuvan.');
    } else porukaUI(r.kod === 'ZASTARJELO' ? 'greska' : 'greska', r.poruka);
  }
  async function podnesi() {
    await sacuvaj(false);
    const f = L.nedostajuObavezna(izv.sadrzaj);
    if (f.length) { porukaUI('greska', 'Obavezna polja: ' + f.join('; ')); return; }
    const r = await Api.podnesi(UI.stanje.godina, UI.stanje.mjesec, izv.revizija, zahtjev());
    if (r.ok) osvjezi('uspjeh', r.poruka + (r.na_vrijeme === false ? ' — POSLIJE roka.' : ''));
    else if (r.kod === 'VALIDACIJA' && r.polja) porukaUI('greska', r.poruka + ' (' + r.polja.join('; ') + ')');
    else porukaUI('greska', r.poruka);
  }
  async function vrati() {
    const napomena = (document.getElementById('dir-napomena') || {}).value || '';
    const r = await Api.vrati(UI.stanje.godina, UI.stanje.mjesec, napomena);
    if (r.ok) osvjezi('uspjeh', r.poruka); else porukaUI('greska', r.poruka);
  }
  async function odobri() {
    const ocjenaRaw = (document.getElementById('dir-ocjena') || {}).value;
    const ocjena = ocjenaRaw ? Number(ocjenaRaw) : null;
    const r = await Api.odobri(UI.stanje.godina, UI.stanje.mjesec, ocjena);
    if (r.ok) osvjezi('uspjeh', r.poruka); else porukaUI('greska', r.poruka);
  }
  async function zakljucaj() {
    if (!confirm('Zaključati period? Zaključani period se ne mijenja bez ovlaštenog postupka.')) return;
    const r = await Api.zakljucaj(UI.stanje.godina, UI.stanje.mjesec);
    if (r.ok) osvjezi('uspjeh', r.poruka); else porukaUI('greska', r.poruka);
  }
  function porukaUI(tip, tekst) { UI.poruka(okvirPoruka, tip, tekst); }
  /* revizija 05.12.2026.: poruka o uspjehu se prikazuje NAKON ponovnog iscrtavanja (ranije je odmah nestajala) */
  async function osvjezi(tip, tekst) { const glavni = document.getElementById('glavni'); await ekranIzvjestaj(glavni); if (tekst) porukaUI(tip, tekst); }

  UI.ekranIzvjestaj = ekranIzvjestaj;
})();
