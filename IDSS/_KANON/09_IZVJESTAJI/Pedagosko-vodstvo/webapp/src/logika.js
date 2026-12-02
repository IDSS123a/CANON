/* =====================================================================
   LOGIKA — konstante, pravila prikaza, datumi, KPI pragovi.
   Poslovna pravila provjerava server; ova kopija služi samo za prikaz.
   ===================================================================== */
const L = (() => {
  'use strict';

  const ULOGE = ['lider', 'direktor', 'admin'];
  const USTANOVE = ['IDSS', 'IMH', 'ZAJEDNICKO'];
  const USTANOVAX = { IDSS: 'IDSS (škola)', IMH: 'IMH (Montessori)', ZAJEDNICKO: 'Zajedničko' };

  const STATUS_IZV = {
    nacrt:    { t: 'Nacrt',              c: 'sivo' },
    podnesen: { t: 'Podnesen',           c: 'plavo' },
    vracen:   { t: 'Vraćen na doradu',   c: 'crveno' },
    odobren:  { t: 'Odobren',            c: 'zeleno' },
    zakljucan:{ t: 'Zaključan',          c: 'sivo' }
  };

  const STATUS_PREP = {
    OTVORENA: { t: 'Otvorena', c: 'sivo' },
    U_TOKU: { t: 'U toku', c: 'plavo' },
    CEKA_ODLUKU: { t: 'Čeka odluku uprave', c: 'zuto' },
    BLOKIRANA: { t: 'Blokirana', c: 'crveno' },
    ZAVRSENA_CEKA_PROVJERU: { t: 'Završena — čeka provjeru', c: 'zuto' },
    PROVJERENA_ZATVORENA: { t: 'Provjerena i zatvorena', c: 'zeleno' },
    OTKAZANA_UZ_RAZLOG: { t: 'Obustavljena uz razlog', c: 'sivo' }
  };

  const KATEGORIJA_RIZIKA = {
    RUTINSKO: { t: 'Rutinsko — redovno praćenje', c: 'sivo' },
    PRIORITETNO: { t: 'Prioritetno — pravovremena procjena', c: 'zuto' },
    HITNO: { t: 'Hitno — neposredno postupanje', c: 'crveno' },
    ZASTITA_DJETETA: { t: 'Zaštita djeteta / zakonska usklađenost — ODMAH', c: 'crveno' }
  };

  const OSOBE = {
    ADNANA_AGIC: { t: 'Adnana Agić', ustanova: 'IDSS' },
    AMINA_HRUSTEMOVIC: { t: 'Amina Hrustemović', ustanova: 'IMH' }
  };

  const TRANZICIJE = {
    IMH_PREDSKOLSKA: 'IMH → IDSS predškolska grupa',
    PRED_SKOSKA_I_RAZRED: 'IDSS predškolska grupa → I razred',
    IX_SREDNJA: 'IDSS IX razred → srednja škola'
  };

  const VRSTE_AKTIVNOSTI = {
    OPAZANJE: 'Opažanje nastave/odgojnog rada', KONSULTACIJA: 'Konsultacija sa stručnim radnikom',
    PODRSKA: 'Podrška učenicima/djeci (agregirano)', PREVENTIVA: 'Preventivna aktivnost',
    RODITELJI: 'Saradnja s roditeljima', MENTORSTVO: 'Mentorstvo', ORIJENTACIJA: 'Profesionalna orijentacija',
    TRANZICIJA: 'Tranzicijska aktivnost', POTENCIJALI: 'Razvoj potencijala',
    ADMINISTRACIJA: 'Administracija/dokumentovanje', DRUGO: 'Drugo'
  };

  const MJESECI = ['januar','februar','mart','april','maj','juni','juli','august','septembar','oktober','novembar','decembar'];

  /* Celine mjesečnog izvještaja A–N (mandat §5.3) */
  const SEKCIJE = [
    { kod: 'B', naziv: 'Sažetak mjeseca', polja: [
      { k: 'postignuca', n: 'Najvažnija realizovana postignuća', tip: 'tekst', obavezno: true },
      { k: 'zapazanja', n: 'Ključna zapažanja', tip: 'tekst' },
      { k: 'rizici_sazetak', n: 'Najvažniji problemi i rizici', tip: 'tekst' },
      { k: 'promjene', n: 'Promjene u odnosu na prethodni mjesec', tip: 'tekst' },
      { k: 'odluke_uprave', n: 'Odluke ili podrška potrebna od uprave', tip: 'tekst' },
      { k: 'prioriteti', n: 'Prioriteti za naredni mjesec (3–7)', tip: 'tekst', obavezno: true }
    ]},
    { kod: 'C', naziv: 'IDSS — mjesečni pregled', polja: [
      { k: 'prioriteti', n: 'Planirani prioriteti', tip: 'tekst' },
      { k: 'realizovano', n: 'Realizovane pedagoške aktivnosti', tip: 'tekst' },
      { k: 'opazanja', n: 'Posjete/opažanja nastave', tip: 'tekst' },
      { k: 'konsultacije', n: 'Konsultacije s nastavnicima', tip: 'tekst' },
      { k: 'podrska', n: 'Individualna i grupna podrška učenicima (agregirano)', tip: 'tekst' },
      { k: 'preventiva', n: 'Preventivne aktivnosti', tip: 'tekst' },
      { k: 'roditelji', n: 'Saradnja s roditeljima', tip: 'tekst' },
      { k: 'mentorstvo', n: 'Mentorstvo — Adnana Agić', tip: 'tekst' },
      { k: 'tranzicije', n: 'Tranzicije (predškolska → I razred; IX → srednja)', tip: 'tekst' },
      { k: 'dogovori', n: 'Stanje realizacije prethodnih dogovora', tip: 'tekst' },
      { k: 'procjena_statusa', n: 'Procjena pedagoškog statusa IDSS-a', tip: 'tekst' }
    ]},
    { kod: 'D', naziv: 'IMH — mjesečni pregled', polja: [
      { k: 'prioriteti', n: 'Planirani prioriteti', tip: 'tekst' },
      { k: 'realizovano', n: 'Realizovane pedagoške aktivnosti', tip: 'tekst' },
      { k: 'opazanja', n: 'Posmatranje odgojno-obrazovnog rada', tip: 'tekst' },
      { k: 'konsultacije', n: 'Konsultacije s odgajateljima', tip: 'tekst' },
      { k: 'adaptacija', n: 'Praćenje adaptacije', tip: 'tekst' },
      { k: 'preventiva', n: 'Preventivne i razvojne aktivnosti', tip: 'tekst' },
      { k: 'roditelji', n: 'Saradnja s roditeljima', tip: 'tekst' },
      { k: 'mentorstvo', n: 'Mentorstvo — Amina Hrustemović', tip: 'tekst' },
      { k: 'tranzicija', n: 'Tranzicija IMH → IDSS predškolska grupa', tip: 'tekst' },
      { k: 'dogovori', n: 'Stanje realizacije prethodnih dogovora', tip: 'tekst' },
      { k: 'procjena_statusa', n: 'Procjena pedagoškog statusa IMH-a', tip: 'tekst' }
    ]},
    { kod: 'F', naziv: 'Mentorstvo i razvoj stručnih saradnika', polja: [
      { k: 'adic', n: 'Rad s Adnanom Agić (IDSS)', tip: 'tekst' },
      { k: 'hrustemovic', n: 'Rad s Aminom Hrustemović (IMH)', tip: 'tekst' },
      { k: 'napredak', n: 'Napredak i preostale potrebe', tip: 'tekst' },
      { k: 'koraci', n: 'Naredni koraci', tip: 'tekst' }
    ]},
    { kod: 'G', naziv: 'Radionice i profesionalni razvoj', polja: [
      { k: 'plan', n: 'Planirane i održane radionice', tip: 'tekst' },
      { k: 'evaluacija', n: 'Evaluacija i primjena', tip: 'tekst' }
    ]},
    { kod: 'H', naziv: 'Razvoj potencijala', polja: [
      { k: 'pregled', n: 'Pregled procesa (bez kvota i etiketiranja)', tip: 'tekst' },
      { k: 'planovi', n: 'Planovi obogaćivanja i praćenje', tip: 'tekst' }
    ]},
    { kod: 'I', naziv: 'Tranzicije', polja: [
      { k: 'imh', n: 'IMH → IDSS predškolska grupa', tip: 'tekst' },
      { k: 'prvi', n: 'Predškolska → I razred', tip: 'tekst' },
      { k: 'deveti', n: 'IX razred → srednja škola', tip: 'tekst' }
    ]},
    { kod: 'K', naziv: 'Rizici', polja: [
      { k: 'pregled', n: 'Pregled rizika i postupanje (hitno se ne čeka mjesec)', tip: 'tekst' }
    ]},
    { kod: 'L', naziv: 'Roditelji i prevencija', polja: [
      { k: 'konsultacije', n: 'Konsultacije i radionice (agregirano)', tip: 'tekst' },
      { k: 'prevencija', n: 'Preventivni rad (agregirano)', tip: 'tekst' }
    ]},
    { kod: 'M', naziv: 'Preporuke i mjere', polja: [
      { k: 'nove', n: 'Nove mjere u mjesecu', tip: 'tekst' },
      { k: 'u_toku', n: 'Mjere u toku / kojima ističe rok', tip: 'tekst' },
      { k: 'zatvorene', n: 'Zatvorene mjere i dokaz učinka', tip: 'tekst' }
    ]},
    { kod: 'N', naziv: 'Završna procjena', polja: [
      { k: 'opca_procjena', n: 'Opća procjena mjeseca', tip: 'tekst', obavezno: true },
      { k: 'realizacija_plana', n: 'Realizacija plana', tip: 'tekst' },
      { k: 'odstupanja', n: 'Ključna odstupanja', tip: 'tekst' },
      { k: 'odluke', n: 'Odluke potrebne od uprave', tip: 'tekst' },
      { k: 'fokus_narednog', n: 'Fokus narednog mjeseca', tip: 'tekst', obavezno: true }
    ]}
  ];

  /* Polja harmonizacijskog analitičkog reda (mandat §5.3.E) */
  const HARMONIZACIJA_POLJA = ['c_injenica', 'znacenje', 'potreba', 'mjera', 'odgovornost', 'rok', 'provjera'];
  const HARMONIZACIJA_NAZIVI = { c_injenica: 'Činjenica', znacenje: 'Značenje', potreba: 'Potreba', mjera: 'Mjera', odgovornost: 'Odgovornost', rok: 'Rok', provjera: 'Provjera' };

  /* ---------- Datum i radni dani (prikaz; server je autoritet) ---------- */
  function noviDatum(d) { return d instanceof Date ? new Date(d) : new Date(d + 'T00:00:00'); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function danOdmora(d) { const x = noviDatum(d); const dow = x.getDay(); return dow === 0 || dow === 6; }
  function jeNeradni(d, neradni) { const x = iso(noviDatum(d)); return (neradni || []).some(n => n.datum === x); }
  function prviRadni(poslije, neradni) {
    let d = noviDatum(poslije); d.setDate(d.getDate() + 1);
    while (danOdmora(d) || jeNeradni(d, neradni)) d.setDate(d.getDate() + 1);
    return d;
  }
  function rokPodnosenja(godina, mjesec, dan, neradni) {
    dan = dan || 5;
    let d = new Date(godina, mjesec - 1 + 1, dan);
    while (danOdmora(d) || jeNeradni(d, neradni)) d.setDate(d.getDate() + 1);
    return iso(d);
  }
  function danaDo(datumRoka) {
    if (!datumRoka) return null;
    const r = noviDatum(datumRoka); const n = new Date(); n.setHours(0,0,0,0);
    return Math.round((r - n) / 86400000);
  }
  function prikazDatum(d) { if (!d) return ''; const x = noviDatum(d); return x.toLocaleDateString('bs-BA', { day: '2-digit', month: '2-digit', year: 'numeric' }); }

  /* ---------- KPI pragovi (prikaz; server računa obračun) ---------- */
  function statusProcenta(p, pragZeleno, pragZuto) {
    if (p === null || p === undefined) return { c: 'sivo', t: 'Nije dostupno' };
    pragZeleno = pragZeleno || 80; pragZuto = pragZuto || 50;
    if (p >= pragZeleno) return { c: 'zeleno', t: 'Zeleno' };
    if (p >= pragZuto) return { c: 'zuto', t: 'Žuto' };
    return { c: 'crveno', t: 'Crveno' };
  }
  function znakTekst(z) { return { OK: '', 'N/A': 'N/A', MISSING_DATA: 'Nije uneseno' }[z] || z; }

  /* ---------- Klijentska validacija predaje (server validira opet) ---------- */
  function nedostajuObavezna(sadrzaj) {
    const f = [];
    if (!sadrzaj || !sadrzaj.B || !(sadrzaj.B.sazetak || '').trim()) f.push('B: Sažetak mjeseca');
    if (!sadrzaj || !sadrzaj.N || !(sadrzaj.N.opca_procjena || '').trim()) f.push('N: Opća procjena');
    if (!sadrzaj || !sadrzaj.N || !(sadrzaj.N.fokus_narednog || '').trim()) f.push('N: Fokus narednog mjeseca');
    if (!sadrzaj || !Array.isArray(sadrzaj.E) || sadrzaj.E.length === 0) f.push('E: Harmonizacija (najmanje jedan analitički red)');
    return f;
  }

  /* ---------- Demo podaci (sintetički, nikad stvarni) ---------- */
  function demoPodaci() {
    const sada = new Date(); const godina = sada.getFullYear(); const mjesec = sada.getMonth() + 1;
    return {
      aktivnosti: [
        { id: 'a1', godina, mjesec, ustanova: 'IDSS', vrsta: 'OPAZANJE', planirano: false, naslov: 'Opažanje nastave matematike, VII razred', opis: 'Organizacija razreda i motivacija.', datum: `${godina}-${String(mjesec).padStart(2,'0')}-08`, dokaz: 'Zapis opažanja u planu rada', kpi_kod: 'OPAZANJE' },
        { id: 'a2', godina, mjesec, ustanova: 'IDSS', vrsta: 'KONSULTACIJA', planirano: false, naslov: 'Konsultacija: diferencijacija zadatka', opis: 'Dogovoreni koraci za tri nastavnika.', datum: `${godina}-${String(mjesec).padStart(2,'0')}-12`, dokaz: 'Zapis konsultacije', kpi_kod: 'KONSULTACIJE' },
        { id: 'a3', godina, mjesec, ustanova: 'IMH', vrsta: 'OPAZANJE', planirano: false, naslov: 'Posmatranje odgojnog rada — praktični život', opis: 'Interakcija odgajatelj–dijete, samostalnost.', datum: `${godina}-${String(mjesec).padStart(2,'0')}-06`, dokaz: 'Zapis posmatranja', kpi_kod: 'OPAZANJE' },
        { id: 'a4', godina, mjesec, ustanova: 'IMH', vrsta: 'PREVENTIVA', planirano: false, naslov: 'Razvojna aktivnost: emocionalna regulacija', opis: 'Grupna aktivnost u dva odjeljenja.', datum: `${godina}-${String(mjesec).padStart(2,'0')}-15`, dokaz: 'Plan i kratka evaluacija', kpi_kod: 'PREVENTIVNE' },
        { id: 'a5', godina, mjesec, ustanova: 'IDSS', vrsta: 'RODITELJI', planirano: true, naslov: 'Plan: roditeljska konsultacija — tranzicija devetaša', opis: '', datum: `${godina}-${String(mjesec).padStart(2,'0')}-22`, dokaz: '', kpi_kod: 'RODITELJSKE_KONSULTACIJE' }
      ],
      kpi_rezultati: [
        { id: 'k1', kod: 'OPAZANJE', ustanova: 'IDSS', godina, mjesec, stvarno: 4, znak: 'OK', dokaz: 'Registar aktivnosti', razlog: '', korektivna_mjera: '', odgovorna: '', rok: null, kritican_propust: false },
        { id: 'k2', kod: 'OPAZANJE', ustanova: 'IMH', godina, mjesec, stvarno: 3, znak: 'OK', dokaz: 'Registar aktivnosti', razlog: 'Jedno opažanje premješteno zbog adaptacije grupe', korektivna_mjera: 'Nadoknada u narednoj sedmici', odgovorna: 'Amina Habul', rok: null, kritican_propust: false },
        { id: 'k3', kod: 'MENTORSKE_SESIJE', ustanova: 'IDSS', godina, mjesec, stvarno: 4, znak: 'OK', dokaz: 'Registar mentorskih sesija', razlog: '', korektivna_mjera: '', odgovorna: '', rok: null, kritican_propust: false },
        { id: 'k4', kod: 'PREPORUKE_STATUS', ustanova: 'ZAJEDNICKO', godina, mjesec, stvarno: 85, znak: 'OK', dokaz: 'Registar preporuka', razlog: '', korektivna_mjera: '', odgovorna: '', rok: null, kritican_propust: false },
        { id: 'k5', kod: 'RADIONICA_STRUCNO', ustanova: 'IMH', godina, mjesec, stvarno: null, znak: 'MISSING_DATA', dokaz: '', razlog: 'Radionica zakazana za kraj mjeseca', korektivna_mjera: '', odgovorna: 'Amina Habul', rok: null, kritican_propust: false }
      ],
      mentorske_sesije: [
        { id: 'm1', osoba: 'ADNANA_AGIC', ustanova: 'IDSS', datum: `${godina}-${String(mjesec).padStart(2,'0')}-03`, trajanje_min: 60, tema: 'Plan mjesečnih prioriteta', cilj: 'Dva razvojna cilja', dogovoreni_koraci: 'Pripremiti opažanja za VII razred', rok_koraka: `${godina}-${String(mjesec).padStart(2,'0')}-18`, naredni_termin: `${godina}-${String(mjesec).padStart(2,'0')}-10`, opazanja: '' },
        { id: 'm2', osoba: 'AMINA_HRUSTEMOVIC', ustanova: 'IMH', datum: `${godina}-${String(mjesec).padStart(2,'0')}-05`, trajanje_min: 60, tema: 'Adaptacija nove grupe', cilj: 'Rutine i emocionalna sigurnost', dogovoreni_koraci: 'Uvesti vizuelni raspored dana', rok_koraka: `${godina}-${String(mjesec).padStart(2,'0')}-20`, naredni_termin: `${godina}-${String(mjesec).padStart(2,'0')}-12`, opazanja: '' }
      ],
      radionice: [
        { id: 'r1', ustanova: 'IDSS', ciljna_grupa: 'STRUCNO_OSOBLJE', tema: 'Pozitivna disciplina i upravljanje razredom', cilj: 'Primijeniti tri tehnike u nastavi', datum: `${godina}-${String(mjesec).padStart(2,'0')}-14`, evaluacija: 'Visoka korisnost (evaluacioni listići)', primjena: 'Provjera kroz opažanja u narednom mjesecu' }
      ],
      potencijali: [
        { id: 'p1', ustanova: 'IMH', oznaka: 'IMH-2027-03', domen: 'Jezik i komunikacija', izvori: 'Posmatranje (2×), portfolio radova, razgovor s odgajateljicom', glas_djeteta: 'Bira jezičke aktivnosti u slobodnom radu', cilj: 'Obogaćivanje jezičkih aktivnosti', plan_obogacivanja: 'Dvojezični projekat priča', odgovorna: 'Odgajateljica + Amina Habul', pocetak: `${godina}-${String(mjesec).padStart(2,'0')}-02`, pregled: `${godina}-${String((mjesec % 12) + 1).padStart(2,'0')}-02`, status: 'PRIMJENA', dobrobit: 'Visok angažman' }
      ],
      tranzicije_koraci: [
        { id: 't1', tranzicija: 'IX_SREDNJA', godina, naziv: 'Samoprocjena interesa — svi učenici IX razreda', datum_plan: `${godina}-${String(mjesec).padStart(2,'0')}-10`, datum_real: `${godina}-${String(mjesec).padStart(2,'0')}-09`, status: 'REALIZOVANO', dokaz: 'Individualni profili interesa', napomena: '' },
        { id: 't2', tranzicija: 'IMH_PREDSKOLSKA', godina, naziv: 'Zajednička aktivnost s predškolskom grupom IDSS-a', datum_plan: `${godina}-${String(mjesec).padStart(2,'0')}-25`, datum_real: null, status: 'U_TOKU', dokaz: '', napomena: '' },
        { id: 't3', tranzicija: 'PRED_SKOSKA_I_RAZRED', godina, naziv: 'Posjeta učionici prvog razreda', datum_plan: `${godina}-${String(mjesec).padStart(2,'0')}-18`, datum_real: null, status: 'PLANIRANO', dokaz: '', napomena: '' }
      ],
      preporuke: [
        { id: 'pr1', ustanova: 'IDSS', oblast: 'Organizacija razreda', izvor_fakat: 'Opažanje nastave 08.; tri učenika bez radnih materijala na početku časa', opis_potrebe: 'Uspostaviti početnu rutinu časa', prioritet: 'SREDNJI', mjera: 'Dogovor s nastavnikom o početnoj rutini + opažanje provjere', odgovorna: 'Amina Habul + nastavnik', rok: `${godina}-${String(mjesec).padStart(2,'0')}-28`, status: 'U_TOKU', dokaz: '', razlog_statusa: '', datum_zatvaranja: null },
        { id: 'pr2', ustanova: 'ZAJEDNICKO', oblast: 'Harmonizacija', izvor_fakat: 'Različiti obrasci dokumentovanja opažanja u IDSS i IMH', opis_potrebe: 'Jedinstven minimalni standard zapisa opažanja', prioritet: 'VISOK', mjera: 'Izraditi zajednički minimalni standard (plan harmonizacije, do 60. dana)', odgovorna: 'Amina Habul', rok: null, status: 'CEKA_ODLUKU', dokaz: '', razlog_statusa: 'Potrebno odobrenje uprave za standard', datum_zatvaranja: null }
      ],
      rizici: [
        { id: 'ri1', ustanova: 'IDSS', kategorija: 'PRIORITETNO', opis: 'Vršnjački sukob u razredu VI — uočeno tokom opažanja', datum_uocen: `${godina}-${String(mjesec).padStart(2,'0')}-08`, status: 'U_POSTUPANJU', odgovorna: 'Amina Habul', sljedeci_korak: 'Razgovori i preventivna aktivnost', rok: `${godina}-${String(mjesec).padStart(2,'0')}-20`, protokol_ref: 'Postupak prevencije nasilja' },
        { id: 'ri2', ustanova: 'IMH', kategorija: 'RUTINSKO', opis: 'Dijete s težom adaptacijom — individualna podrška', datum_uocen: `${godina}-${String(mjesec).padStart(2,'0')}-05`, status: 'U_POSTUPANJU', odgovorna: 'Odgajateljice + Amina Habul', sljedeci_korak: 'Individualni plan podrške', rok: null, protokol_ref: '' }
      ],
      pregledi: [],
      neradni_dani: [],
      izvjestaji: {}
    };
  }

  return {
    ULOGE, USTANOVE, USTANOVAX, STATUS_IZV, STATUS_PREP, KATEGORIJA_RIZIKA, OSOBE, TRANZICIJE,
    VRSTE_AKTIVNOSTI, MJESECI, SEKCIJE, HARMONIZACIJA_POLJA, HARMONIZACIJA_NAZIVI,
    noviDatum, iso, danOdmora, jeNeradni, prviRadni, rokPodnosenja, danaDo, prikazDatum,
    statusProcenta, znakTekst, nedostajuObavezna, demoPodaci
  };
})();
