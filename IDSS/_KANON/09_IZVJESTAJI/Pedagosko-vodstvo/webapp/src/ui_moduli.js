/* =====================================================================
   UI MODULI — registri: ustanove (IDSS/IMH), harmonizacija (pregled),
   mentorstvo, radionice, potencijali, tranzicije, preporuke, rizici,
   pregledi 30/90/180. Generički renderer registra iz šeme polja.
   ===================================================================== */
const Moduli = (() => {
  'use strict';
  const E = UI.el;

  const mozeUnos = () => ['lider', 'direktor'].includes(UI.stanje.profil.uloga);   // 006: direktor ima sva prava
  function izbor(ime, opcije, trenutno, onChange) {
    const s = E('select', { 'aria-label': ime, onchange: ev => onChange(ev.target.value) },
      ...opcije.map(o => E('option', { value: o.k, tekst: o.t })));
    s.value = trenutno || opcije[0].k;
    return s;
  }

  /* ---------- generički registar ---------- */
  function registarEkran({ naslov, tabela, polja, redTekst, filterMjesec, uvod, upozorenje }) {
    return async glavni => {
      const r = await Api.registar(tabela, filterMjesec ? UI.stanje.godina : null, filterMjesec ? UI.stanje.mjesec : null);
      if (!r.ok) throw r;
      const podaci = r.podaci || [];
      const porukaOkvir = E('div');
      const formaOkvir = E('div');

      function forma(zapis) {
        const novi = !zapis;
        const model = Object.assign({}, zapis || {});
        const greske = E('div');
        const inputi = polja.map(p => {
          let input;
          if (p.tip === 'select') {
            input = E('select', {},
              ...p.opcije.map(o => E('option', { value: o.k, tekst: o.t })));
            input.value = model[p.k] || p.zadano || p.opcije[0].k;
          } else if (p.tip === 'datum') {
            input = E('input', { type: 'date' }); input.value = model[p.k] || '';
          } else if (p.tip === 'broj') {
            input = E('input', { type: 'number', min: p.min || '0', max: p.max || '999' }); input.value = model[p.k] ?? '';
          } else {
            input = E('textarea', { rows: p.visina || '2' }); input.value = model[p.k] || '';
          }
          input.addEventListener('input', ev => { model[p.k] = ev.target.value; });
          return E('div', {},
            E('label', { klasa: p.obavezno ? 'obavezno' : '', tekst: p.n }), input,
            p.napomena ? E('div', { klasa: 'podnaslov', tekst: p.napomena }) : null);
        });
        formaOkvir.replaceChildren(E('div', { klasa: 'izmjenjivo' },
          E('h3', { tekst: novi ? 'Novi zapis' : 'Izmjena zapisa' }),
          E('div', { klasa: 'forma-mreza' }, ...inputi), greske,
          E('div', { klasa: 'dugmad' },
            E('button', { klasa: 'dugme', tekst: 'Sačuvaj', onclick: async () => {
              const nedostaje = polja.filter(p => p.obavezno && !String(model[p.k] || '').trim());
              if (nedostaje.length) { greske.replaceChildren(E('div', { klasa: 'poruka greska', role: 'alert', tekst: 'Obavezno: ' + nedostaje.map(p => p.n).join(', ') })); return; }
              if (filterMjesec) { model.godina = UI.stanje.godina; model.mjesec = UI.stanje.mjesec; }
              const odg = await Api.registarUpis(tabela, model);
              if (odg.ok) { porukaOkvir.replaceChildren(E('div', { klasa: 'poruka uspjeh', role: 'status', tekst: odg.poruka })); formaOkvir.replaceChildren(); ponovoIscrtaj(); }
              else greske.replaceChildren(E('div', { klasa: 'poruka greska', role: 'alert', tekst: odg.poruka }));
            }}),
            E('button', { klasa: 'dugme sporedno', tekst: 'Odustani', onclick: () => formaOkvir.replaceChildren() }))));
        formaOkvir.querySelector('input,textarea,select').focus();
      }

      async function brisi(zapis) {
        const razlog = prompt('Razlog brisanja (obavezan, ide u revizorski trag):');
        if (razlog === null) return;
        const odg = await Api.registarBrisi(tabela, zapis.id, razlog || '');
        porukaOkvir.replaceChildren(E('div', { klasa: 'poruka ' + (odg.ok ? 'uspjeh' : 'greska'), role: 'alert', tekst: odg.poruka }));
        if (odg.ok) ponovoIscrtaj();
      }

      function tabelaIz(redovi) {
        if (!redovi.length) return E('p', { klasa: 'prazno', tekst: 'Nema zapisa.' });
        return E('table', { klasa: 'tabela' },
          E('thead', {}, E('tr', {}, ...polja.filter(p => !p.skriveno).map(p => E('th', { tekst: p.n })), E('th', { tekst: '' }))),
          E('tbody', {}, ...redovi.map(z => E('tr', {},
            ...polja.filter(p => !p.skriveno).map(p => {
              const vrednost = p.prikaz ? p.prikaz(z) : (z[p.k] ?? '');
              return E('td', {}, vrednost);
            }),
            mozeUnos() ? E('td', {},
              E('button', { klasa: 'mali-dugme', tekst: 'Izmijeni', onclick: () => forma(z) }),
              ' ',
              E('button', { klasa: 'mali-dugme', tekst: 'Briši', onclick: () => brisi(z) })) : E('td', { tekst: '' })))));
      }

      async function ponovoIscrtaj() { const gl = document.getElementById('glavni'); await glavniEkran(gl); }
      async function glavniEkran(g) {
        const rr = await Api.registar(tabela, filterMjesec ? UI.stanje.godina : null, filterMjesec ? UI.stanje.mjesec : null);
        if (!rr.ok) throw rr;
        g.replaceChildren(
          E('div', { klasa: 'zaglavlje' }, E('h1', { tekst: naslov }),
            filterMjesec ? UI.odabirPerioda(() => ponovoIscrtaj()) : null),
          uvod ? E('p', { klasa: 'podnaslov', tekst: uvod }) : null,
          upozorenje ? E('div', { klasa: 'upozorenje zuto', tekst: upozorenje }) : null,
          porukaOkvir, formaOkvir,
          E('div', { klasa: 'panel' }, tabelaIz(rr.podaci || [])),
          mozeUnos() ? E('div', { klasa: 'dugmad' }, E('button', { klasa: 'dugme', tekst: 'Dodaj zapis', onclick: () => forma(null) })) : null
        );
      }
      /* prvo iscrtavanje koristi već učitane podatke */
      /* prvo iscrtavanje koristi već učitane podatke */
      glavni.replaceChildren(
        E('div', { klasa: 'zaglavlje' }, E('h1', { tekst: naslov }),
          filterMjesec ? UI.odabirPerioda(() => ponovoIscrtaj()) : null),
        uvod ? E('p', { klasa: 'podnaslov', tekst: uvod }) : null,
        upozorenje ? E('div', { klasa: 'upozorenje zuto', tekst: upozorenje }) : null,
        porukaOkvir, formaOkvir,
        E('div', { klasa: 'panel' }, tabelaIz(podaci)),   // revizija 05.12.2026. (PV-09): ranije ReferenceError (tabelaEl)
        mozeUnos() ? E('div', { klasa: 'dugmad' }, E('button', { klasa: 'dugme', tekst: 'Dodaj zapis', onclick: () => forma(null) })) : null
      );
    };
  }

  /* ---------- ekrani ---------- */
  const USTAN_OPCIJE = [{ k: 'IDSS', t: 'IDSS' }, { k: 'IMH', t: 'IMH' }, { k: 'ZAJEDNICKO', t: 'Zajedničko' }];
  const USTAN_DVA = [{ k: 'IDSS', t: 'IDSS' }, { k: 'IMH', t: 'IMH' }];

  const ekranUstanova = ustanova => registarEkran({
    naslov: `${ustanova} — aktivnosti i pokazatelji`,
    tabela: 'aktivnosti', filterMjesec: true,
    uvod: ustanova === 'IDSS'
      ? 'Opažanja nastave, konsultacije s nastavnicima, podrška učenicima (agregirano), prevencija, roditelji, tranzicije i profesionalna orijentacija.'
      : 'Posmatranje odgojno-obrazovnog rada, konsultacije s odgajateljima, adaptacija, preventivne i razvojne aktivnosti, partnerstvo s roditeljima.',
    polja: [
      { k: 'vrsta', n: 'Vrsta', tip: 'select', obavezno: true, opcije: Object.entries(L.VRSTE_AKTIVNOSTI).map(([k, t]) => ({ k, t })), prikaz: z => L.VRSTE_AKTIVNOSTI[z.vrsta] || z.vrsta },
      { k: 'naslov', n: 'Naslov', tip: 'tekst', obavezno: true, visina: '1' },
      { k: 'ustanova', n: 'Ustanova', tip: 'select', opcije: [{ k: ustanova, t: ustanova }], skriveno: true },
      { k: 'planirano', n: 'Planirano/Realizovano', tip: 'select', opcije: [{ k: 'false', t: 'Realizovano' }, { k: 'true', t: 'Planirano' }], zadano: 'false', prikaz: z => z.planirano ? 'Planirano' : 'Realizovano' },
      { k: 'datum', n: 'Datum', tip: 'datum', prikaz: z => L.prikazDatum(z.datum) },
      { k: 'opis', n: 'Opis / sažetak', tip: 'tekst' },
      { k: 'dokaz', n: 'Dokaz realizacije', tip: 'tekst' },
      { k: 'kpi_kod', n: 'Povezani KPI (kod)', tip: 'tekst', visina: '1' }
    ]
  });

  const ekranHarmonizacija = async glavni => {
    const r = await Api.izvjestaj(UI.stanje.godina, UI.stanje.mjesec);
    if (!r.ok) throw r;
    const redovi = (r.izvjestaj && r.izvjestaj.sadrzaj && r.izvjestaj.sadrzaj.E) || [];
    glavni.replaceChildren(
      E('div', { klasa: 'zaglavlje' }, E('h1', { tekst: 'Ukupni pedagoški status i harmonizacija' }),
        UI.odabirPerioda(() => UI.idi('harmonizacija'))),
      E('p', { klasa: 'podnaslov', tekst: 'Harmonizacija ne podrazumijeva ujednačavanje Montessori prakse i školske nastave. Analitički redovi se uređuju u cjelini E mjesečnog izvještaja.' }),
      redovi.length
        ? E('div', { klasa: 'panel' }, E('div', { style: 'overflow-x:auto' },
            E('table', { klasa: 'tabela' },
              E('thead', {}, E('tr', {}, ...L.HARMONIZACIJA_POLJA.map(pk => E('th', { tekst: L.HARMONIZACIJA_NAZIVI[pk] })))),
              E('tbody', {}, ...redovi.map(z => E('tr', {}, ...L.HARMONIZACIJA_POLJA.map(pk => E('td', { tekst: z[pk] || '—' }))))))))
        : E('div', { klasa: 'panel' }, E('p', { klasa: 'prazno', tekst: 'Nema analitičkih redova za odabrani period.' }),
            E('div', { klasa: 'dugmad' }, E('button', { klasa: 'dugme sporedno', tekst: 'Otvori izvještaj (cjelina E)', onclick: () => UI.idi('izvjestaj') }))),
      E('div', { klasa: 'panel' }, E('h2', { tekst: 'Šta se usklađuje, a šta se čuva' }),
        E('table', { klasa: 'tabela' },
          E('thead', {}, E('tr', {}, E('th', { tekst: 'Zajednički okvir' }), E('th', { tekst: 'Specifičnost IDSS-a' }), E('th', { tekst: 'Specifičnost IMH-a' }))),
          E('tbody', {},
            ...[['Dobrobit, sigurnost i dostojanstvo djeteta', 'Školska organizacija, predmetni zahtjevi, razredna struktura', 'Montessori pripremljeno okruženje i razvojni tempo'],
                ['Profesionalna etika i povjerljivost', 'Školsko praćenje učenja i diferencijacija', 'Posmatranje razvoja, izbor i samostalnost'],
                ['Partnerstvo s roditeljima', 'Komunikacija o učenju i školskim očekivanjima', 'Partnerstvo o adaptaciji i porodičnom kontekstu'],
                ['Razvoj potencijala i individualizacija', 'Napredni zadaci, projekti, fleksibilno grupisanje', 'Istraživanje interesa, praktični rad, inicijativa'],
                ['Kontinuitet tranzicija', 'Predškolsko–prvi razred; deveti razred–srednja škola', 'IMH → IDSS predškolska grupa']].map(x => E('tr', {}, ...x.map(c => E('td', { tekst: c })))))))
    );
  };

  const ekranMentorstvo = registarEkran({
    naslov: 'Mentorstvo i razvoj stručnih saradnika',
    tabela: 'mentorske_sesije',
    uvod: 'Mentorstvo je razvojno i podržavajuće, a ne disciplinski ili kazneni mehanizam. Evidencija sadrži samo podatke potrebne za razvojni proces.',
    polja: [
      { k: 'osoba', n: 'Mentorirana osoba', tip: 'select', obavezno: true, opcije: Object.entries(L.OSOBE).map(([k, v]) => ({ k, t: `${v.t} (${v.ustanova})` })), prikaz: z => (L.OSOBE[z.osoba] || {}).t || z.osoba },
      { k: 'ustanova', n: 'Ustanova', tip: 'select', opcije: USTAN_DVA },
      { k: 'datum', n: 'Datum', tip: 'datum', obavezno: true, prikaz: z => L.prikazDatum(z.datum) },
      { k: 'trajanje_min', n: 'Trajanje (min)', tip: 'broj', obavezno: true, visina: '1' },
      { k: 'tema', n: 'Tema', tip: 'tekst', obavezno: true, visina: '1' },
      { k: 'cilj', n: 'Razvojni cilj', tip: 'tekst' },
      { k: 'dogovoreni_koraci', n: 'Dogovoreni koraci', tip: 'tekst' },
      { k: 'rok_koraka', n: 'Rok koraka', tip: 'datum', prikaz: z => L.prikazDatum(z.rok_koraka) },
      { k: 'naredni_termin', n: 'Naredni termin', tip: 'datum', prikaz: z => L.prikazDatum(z.naredni_termin) },
      { k: 'opazanja', n: 'Opažanja rada / analiza slučaja', tip: 'tekst', napomena: 'O konkretnom slučaju koristiti anonimiziranu oznaku, ne povjerljivi dosje.' }
    ]
  });

  const ekranRadionice = registarEkran({
    naslov: 'Radionice i profesionalni razvoj',
    tabela: 'radionice',
    uvod: 'Minimalno jedna radionica mjesečno u IDSS-u i jedna u IMH-u; roditeljske i učeničke/dječije radionice se planiraju kroz godinu prema potrebama.',
    polja: [
      { k: 'ustanova', n: 'Ustanova', tip: 'select', opcije: USTAN_OPCIJE },
      { k: 'ciljna_grupa', n: 'Ciljna grupa', tip: 'select', opcije: [{ k: 'STRUCNO_OSOBLJE', t: 'Stručno osoblje' }, { k: 'RODITELJI', t: 'Roditelji' }, { k: 'UCENICI_DJECA', t: 'Učenici / djeca' }], prikaz: z => ({ STRUCNO_OSOBLJE: 'Stručno osoblje', RODITELJI: 'Roditelji', UCENICI_DJECA: 'Učenici / djeca' })[z.ciljna_grupa] || z.ciljna_grupa },
      { k: 'tema', n: 'Tema', tip: 'tekst', obavezno: true, visina: '1' },
      { k: 'cilj', n: 'Cilj / mjerljiv ishod', tip: 'tekst' },
      { k: 'datum', n: 'Datum', tip: 'datum', obavezno: true, prikaz: z => L.prikazDatum(z.datum) },
      { k: 'evaluacija', n: 'Evaluacija', tip: 'tekst' },
      { k: 'primjena', n: 'Primjena i praćenje', tip: 'tekst' }
    ]
  });

  const ekranPotencijali = registarEkran({
    naslov: 'Razvoj potencijala',
    tabela: 'potencijali',
    uvod: 'Bez kvota i bez etiketiranja: više izvora informacija, glas djeteta, plan obogaćivanja i pregled nakon 4–8 sedmica.',
    polja: [
      { k: 'ustanova', n: 'Ustanova', tip: 'select', opcije: USTAN_DVA },
      { k: 'oznaka', n: 'Anonimizirana oznaka', tip: 'tekst', obavezno: true, visina: '1', napomena: 'Nikad ime dijete/učenika (npr. IMH-2027-03).' },
      { k: 'domen', n: 'Domen potencijala', tip: 'tekst', obavezno: true, visina: '1' },
      { k: 'izvori', n: 'Izvori (više izvora)', tip: 'tekst' },
      { k: 'glas_djeteta', n: 'Glas i interes djeteta/učenika', tip: 'tekst' },
      { k: 'cilj', n: 'Dogovoreni cilj', tip: 'tekst', obavezno: true },
      { k: 'plan_obogacivanja', n: 'Plan obogaćivanja', tip: 'tekst' },
      { k: 'odgovorna', n: 'Odgovorna osoba', tip: 'tekst', visina: '1' },
      { k: 'pocetak', n: 'Početak', tip: 'datum', prikaz: z => L.prikazDatum(z.pocetak) },
      { k: 'pregled', n: 'Pregled (4–8 sedmica)', tip: 'datum', prikaz: z => L.prikazDatum(z.pregled) },
      { k: 'status', n: 'Status', tip: 'select', opcije: [{ k: 'UOCAVANJE', t: 'Uočavanje' }, { k: 'PLAN_DOGOVOREN', t: 'Plan dogovoren' }, { k: 'PRIMJENA', t: 'Primjena' }, { k: 'PREGLAD_4_8', t: 'Pregled 4–8 sedmica' }, { k: 'ZATVORENO_UZ_RAZLOG', t: 'Zatvoreno uz razlog' }], prikaz: z => ({ UOCAVANJE: 'Uočavanje', PLAN_DOGOVOREN: 'Plan dogovoren', PRIMJENA: 'Primjena', PREGLAD_4_8: 'Pregled 4–8 sedmica', ZATVORENO_UZ_RAZLOG: 'Zatvoreno uz razlog' })[z.status] || z.status },
      { k: 'dobrobit', n: 'Angažman / dobrobit / razvoj', tip: 'tekst' }
    ]
  });

  const ekranTranzicije = registarEkran({
    naslov: 'Tri tranzicijska procesa',
    tabela: 'tranzicije_koraci',
    uvod: 'Svaka tranzicija ima godišnji plan, imenovani tim, kalendar i evidenciju. Praćenje nakon prelaska koristi se za prilagođavanje procesa, ne za pripisivanje krivice.',
    polja: [
      { k: 'tranzicija', n: 'Tranzicija', tip: 'select', obavezno: true, opcije: Object.entries(L.TRANZICIJE).map(([k, t]) => ({ k, t })), prikaz: z => L.TRANZICIJE[z.tranzicija] || z.tranzicija },
      { k: 'godina', n: 'Školska godina (početna)', tip: 'broj', obavezno: true, visina: '1' },
      { k: 'naziv', n: 'Korak / aktivnost', tip: 'tekst', obavezno: true, visina: '1' },
      { k: 'datum_plan', n: 'Planirano', tip: 'datum', prikaz: z => L.prikazDatum(z.datum_plan) },
      { k: 'datum_real', n: 'Realizovano', tip: 'datum', prikaz: z => L.prikazDatum(z.datum_real) },
      { k: 'status', n: 'Status', tip: 'select', opcije: [{ k: 'PLANIRANO', t: 'Planirano' }, { k: 'U_TOKU', t: 'U toku' }, { k: 'REALIZOVANO', t: 'Realizovano' }, { k: 'OTKAZANO_UZ_RAZLOG', t: 'Otkazano uz razlog' }], prikaz: z => ({ PLANIRANO: 'Planirano', U_TOKU: 'U toku', REALIZOVANO: 'Realizovano', OTKAZANO_UZ_RAZLOG: 'Otkazano uz razlog' })[z.status] || z.status },
      { k: 'dokaz', n: 'Dokaz', tip: 'tekst', visina: '1' },
      { k: 'napomena', n: 'Napomena', tip: 'tekst' }
    ]
  });

  const ekranPreporuke = registarEkran({
    naslov: 'Preporuke i korektivne mjere',
    tabela: 'preporuke',
    uvod: 'Mjera kreirana u jednom mjesecu ostaje vidljiva dok se ne zatvori uz dokaz ili formalno obustavi. Zatvaranje bez dokaza nije dozvoljeno.',
    polja: [
      { k: 'ustanova', n: 'Ustanova', tip: 'select', opcije: USTAN_OPCIJE },
      { k: 'oblast', n: 'Oblast', tip: 'tekst', obavezno: true, visina: '1' },
      { k: 'izvor_fakat', n: 'Izvor / činjenica', tip: 'tekst', obavezno: true },
      { k: 'opis_potrebe', n: 'Opis potrebe', tip: 'tekst', obavezno: true },
      { k: 'prioritet', n: 'Prioritet', tip: 'select', opcije: [{ k: 'NIZAK', t: 'Nizak' }, { k: 'SREDNJI', t: 'Srednji' }, { k: 'VISOK', t: 'Visok' }], prikaz: z => ({ NIZAK: 'Nizak', SREDNJI: 'Srednji', VISOK: 'Visok' })[z.prioritet] || z.prioritet },
      { k: 'mjera', n: 'Predložena mjera', tip: 'tekst', obavezno: true },
      { k: 'odgovorna', n: 'Odgovorna osoba', tip: 'tekst', obavezno: true, visina: '1' },
      { k: 'rok', n: 'Rok', tip: 'datum', prikaz: z => L.prikazDatum(z.rok) },
      { k: 'status', n: 'Status', tip: 'select', opcije: Object.entries(L.STATUS_PREP).map(([k, v]) => ({ k, t: v.t })), prikaz: z => { const s = L.STATUS_PREP[z.status]; return s ? s.t : z.status; } },
      { k: 'dokaz', n: 'Dokaz realizacije', tip: 'tekst' },
      { k: 'razlog_statusa', n: 'Razlog statusa / obustave', tip: 'tekst' },
      { k: 'datum_zatvaranja', n: 'Datum zatvaranja', tip: 'datum', prikaz: z => L.prikazDatum(z.datum_zatvaranja) }
    ]
  });

  /* dodajemo upozorenje posebno (registarEkran podržava 'upozorenje' kao tekst) */
  const ekranRizici = registarEkran({
    naslov: 'Rizici i eskalacija',
    tabela: 'rizici',
    uvod: 'Ograničiti slobodan tekst za osjetljive slučajeve; detaljna dokumentacija ostaje u ovlaštenom sistemu — ovdje samo minimalna referenca i status.',
    upozorenje: 'Hitna situacija i zaštita djeteta NE ČEKAJU redovni rok, sastanak ili mjesečni izvještaj — postupati odmah prema važećem protokolu i nadležnim osobama.',
    polja: [
      { k: 'ustanova', n: 'Ustanova', tip: 'select', opcije: USTAN_OPCIJE },
      { k: 'kategorija', n: 'Kategorija', tip: 'select', obavezno: true, opcije: Object.entries(L.KATEGORIJA_RIZIKA).map(([k, v]) => ({ k, t: v.t })), prikaz: z => { const s = L.KATEGORIJA_RIZIKA[z.kategorija]; return s ? s.t : z.kategorija; } },
      { k: 'opis', n: 'Opis (minimalni podaci)', tip: 'tekst', obavezno: true },
      { k: 'datum_uocen', n: 'Datum uočavanja', tip: 'datum', prikaz: z => L.prikazDatum(z.datum_uocen) },
      { k: 'status', n: 'Status', tip: 'select', opcije: [{ k: 'OTVOREN', t: 'Otvoren' }, { k: 'U_POSTUPANJU', t: 'U postupanju' }, { k: 'RJESEN', t: 'Riješen' }, { k: 'ZATVOREN_UZ_RAZLOG', t: 'Zatvoren uz razlog' }], prikaz: z => ({ OTVOREN: 'Otvoren', U_POSTUPANJU: 'U postupanju', RJESEN: 'Riješen', ZATVOREN_UZ_RAZLOG: 'Zatvoren uz razlog' })[z.status] || z.status },
      { k: 'odgovorna', n: 'Odgovorna osoba', tip: 'tekst', visina: '1' },
      { k: 'sljedeci_korak', n: 'Sljedeći korak', tip: 'tekst' },
      { k: 'rok', n: 'Rok', tip: 'datum', prikaz: z => L.prikazDatum(z.rok) },
      { k: 'protokol_ref', n: 'Veza na važeći protokol', tip: 'tekst', visina: '1' }
    ]
  });

  const ekranPregledi = registarEkran({
    naslov: 'Formalni pregledi mandata — 30/90/180 dana',
    tabela: 'pregledi',
    uvod: 'Datum početka mandata se konfiguriše u profilu lidera; stvarni datumi pregleda se unose, ne računaju automatski.',
    polja: [
      { k: 'vrsta', n: 'Pregled', tip: 'select', obavezno: true, opcije: [{ k: 'D30', t: '30. dan' }, { k: 'D90', t: '90. dan' }, { k: 'D180', t: '180. dan' }], prikaz: z => ({ D30: '30. dan', D90: '90. dan', D180: '180. dan' })[z.vrsta] || z.vrsta },
      { k: 'datum', n: 'Datum pregleda', tip: 'datum', obavezno: true, prikaz: z => L.prikazDatum(z.datum) },
      { k: 'obuhvat', n: 'Obuhvat', tip: 'tekst' },
      { k: 'procjena', n: 'Procjena realizacije', tip: 'tekst' },
      { k: 'rezultati', n: 'Ostvareni rezultati', tip: 'tekst' },
      { k: 'problemi', n: 'Problemi i ograničenja', tip: 'tekst' },
      { k: 'korekcije', n: 'Korekcije', tip: 'tekst' },
      { k: 'odluke', n: 'Odluke', tip: 'tekst' },
      { k: 'sljedeci_ciljevi', n: 'Naredni ciljevi', tip: 'tekst' }
    ]
  });


  return {
    ekranUstanova, ekranHarmonizacija, ekranMentorstvo, ekranRadionice,
    ekranPotencijali, ekranTranzicije, ekranPreporuke,
    ekranRizici, ekranPregledi
  };
})();
