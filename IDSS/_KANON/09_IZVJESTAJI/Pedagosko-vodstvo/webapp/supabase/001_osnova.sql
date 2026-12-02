-- =====================================================================
-- IDSS Pedagoško vodstvo — 001 OSNOVA (shema, tabele, pomoćne funkcije)
-- Može se ponavljati (idempotentno). Pokreće se kao vlasnik baze.
-- =====================================================================
create schema if not exists lider;

-- ---------- Profili ----------
create table if not exists lider.profili (
  id            uuid primary key references auth.users(id) on delete restrict,
  ime           text not null check (char_length(btrim(ime)) between 2 and 120),
  uloga         text not null check (uloga in ('lider','direktor','admin')),
  aktivan       boolean not null default true,
  telefon       text check (telefon is null or char_length(btrim(telefon)) between 6 and 30),
  datum_pocetka date check (datum_pocetka is not null and datum_pocetka <= current_date + 366),
  kreiran       timestamptz not null default now()
);

-- ---------- Postavke ----------
create table if not exists lider.postavke (
  kljuc      text primary key,
  vrijednost jsonb not null,
  opis       text
);
insert into lider.postavke (kljuc, vrijednost, opis) values
  ('rok_dan_sljedeceg_mjeseca', '5',  'Kalendarski dan sljedećeg mjeseca do kojeg se podnosi izvještaj (DEC-05).'),
  ('rok_dopune_radnih_dana',    '3',  'Broj radnih dana za dopunu nakon vraćanja izvještaja (DEC-05).'),
  ('prag_zeleno',               '80', 'Procenat od kojeg je status zeleno (mandat §6.2).'),
  ('prag_zuto',                 '50', 'Donja granica žutog statusa; ispod je crveno.')
on conflict (kljuc) do nothing;

-- ---------- Neradni dani ----------
create table if not exists lider.neradni_dani (
  datum date primary key,
  naziv text not null check (char_length(btrim(naziv)) between 2 and 120)
);

-- Seed identican aplikaciji Pedagog (06_NERADNI_DANI.sql); subote i nedjelje se racunaju automatski.
insert into lider.neradni_dani (datum, naziv) values
  ('2026-11-25', 'Dan državnosti Bosne i Hercegovine'),
  ('2027-01-01', 'Nova godina')
on conflict (datum) do nothing;

-- ---------- Izvještaji ----------
create table if not exists lider.izvjestaji (
  id                 uuid primary key default gen_random_uuid(),
  autor_id           uuid not null references lider.profili(id),
  godina             int  not null check (godina between 2024 and 2100),
  mjesec             int  not null check (mjesec between 1 and 12),
  status             text not null default 'nacrt' check (status in ('nacrt','podnesen','vracen','odobren','zakljucan')),
  revizija           int  not null default 1,
  ciklus             int  not null default 0,
  sadrzaj            jsonb not null default '{}'::jsonb,
  posljednji_zahtjev uuid,
  rok_podnosenja     date not null,
  rok_dopune         date,
  podnesen_u         timestamptz,
  vracen_u           timestamptz,
  odobren_u          timestamptz,
  zakljucan_u        timestamptz,
  direktor_napomena  text check (direktor_napomena is null or char_length(btrim(direktor_napomena)) <= 2000),
  direktor_ocjena    int check (direktor_ocjena is null or direktor_ocjena between 0 and 10),
  na_vrijeme         boolean,
  kreiran            timestamptz not null default now(),
  azuriran           timestamptz not null default now(),
  unique (godina, mjesec)
);

create table if not exists lider.izvjestaj_snimci (
  id           uuid primary key default gen_random_uuid(),
  izvjestaj_id uuid not null references lider.izvjestaji(id) on delete cascade,
  ciklus       int  not null,
  sadrzaj      jsonb not null,
  snimio_id    uuid references lider.profili(id),
  snimljeno_u  timestamptz not null default now(),
  unique (izvjestaj_id, ciklus)
);

-- ---------- KPI ----------
create table if not exists lider.kpi_definicije (
  kod       text not null check (kod ~ '^[A-Z_]{3,60}$'),
  verzija   int  not null default 1,
  naziv     text not null check (char_length(btrim(naziv)) between 3 and 200),
  ustanova  text not null check (ustanova in ('IDSS','IMH','ZAJEDNICKO')),
  jedinica  text not null,
  cilj      text not null check (char_length(btrim(cilj)) between 1 and 300),
  formula   text not null check (char_length(btrim(formula)) between 3 and 500),
  izvor     text not null check (char_length(btrim(izvor)) between 3 and 300),
  aktivan   boolean not null default true,
  primary key (kod, ustanova)
);

create table if not exists lider.kpi_rezultati (
  id               uuid primary key default gen_random_uuid(),
  kod              text not null,
  ustanova         text not null check (ustanova in ('IDSS','IMH','ZAJEDNICKO')),
  godina           int  not null check (godina between 2024 and 2100),
  mjesec           int  not null check (mjesec between 1 and 12),
  stvarno          numeric(10,2) check (stvarno is null or stvarno >= 0),
  znak             text not null default 'OK' check (znak in ('OK','N/A','MISSING_DATA')),
  dokaz            text check (dokaz is null or char_length(btrim(dokaz)) <= 1000),
  razlog           text check (razlog is null or char_length(btrim(razlog)) <= 1000),
  korektivna_mjera text check (korektivna_mjera is null or char_length(btrim(korektivna_mjera)) <= 1000),
  odgovorna        text check (odgovorna is null or char_length(btrim(odgovorna)) <= 120),
  rok              date,
  kritican_propust boolean not null default false,
  autor_id         uuid references lider.profili(id),
  kreiran          timestamptz not null default now(),
  azuriran         timestamptz not null default now(),
  unique (kod, ustanova, godina, mjesec),
  foreign key (kod, ustanova) references lider.kpi_definicije(kod, ustanova) on delete restrict
);

-- ---------- Aktivnosti ----------
create table if not exists lider.aktivnosti (
  id        uuid primary key default gen_random_uuid(),
  autor_id  uuid not null references lider.profili(id),
  godina    int  not null check (godina between 2024 and 2100),
  mjesec    int  not null check (mjesec between 1 and 12),
  ustanova  text not null check (ustanova in ('IDSS','IMH','ZAJEDNICKO')),
  vrsta     text not null check (vrsta in ('OPAZANJE','KONSULTACIJA','PODRSKA','PREVENTIVA','RODITELJI','MENTORSTVO','ORIJENTACIJA','TRANZICIJA','POTENCIJALI','ADMINISTRACIJA','DRUGO')),
  planirano boolean not null default false,
  naslov    text not null check (char_length(btrim(naslov)) between 3 and 200),
  opis      text check (opis is null or char_length(btrim(opis)) <= 2000),
  datum     date,
  dokaz     text check (dokaz is null or char_length(btrim(dokaz)) <= 500),
  kpi_kod   text, -- kod KPI definicije s kojom se aktivnost povezuje (bez FK: par kod+ustanova)
  kreiran   timestamptz not null default now(),
  azuriran  timestamptz not null default now()
);

-- ---------- Mentorstvo ----------
create table if not exists lider.mentorske_sesije (
  id              uuid primary key default gen_random_uuid(),
  autor_id        uuid not null references lider.profili(id),
  osoba           text not null check (osoba in ('ADNANA_AGIC','AMINA_HRUSTEMOVIC')),
  ustanova        text not null check (ustanova in ('IDSS','IMH')),
  datum           date not null,
  trajanje_min    int  not null check (trajanje_min between 15 and 240),
  tema            text not null check (char_length(btrim(tema)) between 3 and 300),
  cilj            text check (cilj is null or char_length(btrim(cilj)) <= 1000),
  dogovoreni_koraci text check (dogovoreni_koraci is null or char_length(btrim(dogovoreni_koraci)) <= 1000),
  rok_koraka      date,
  naredni_termin  date,
  opazanja        text check (opazanja is null or char_length(btrim(opazanja)) <= 2000),
  kreiran         timestamptz not null default now(),
  azuriran        timestamptz not null default now()
);

-- ---------- Radionice ----------
create table if not exists lider.radionice (
  id           uuid primary key default gen_random_uuid(),
  autor_id     uuid not null references lider.profili(id),
  ustanova     text not null check (ustanova in ('IDSS','IMH','ZAJEDNICKO')),
  ciljna_grupa text not null check (ciljna_grupa in ('STRUCNO_OSOBLJE','RODITELJI','UCENICI_DJECA')),
  tema         text not null check (char_length(btrim(tema)) between 3 and 300),
  cilj         text check (cilj is null or char_length(btrim(cilj)) <= 500),
  datum        date not null,
  evaluacija   text check (evaluacija is null or char_length(btrim(evaluacija)) <= 1000),
  primjena     text check (primjena is null or char_length(btrim(primjena)) <= 1000),
  kreiran      timestamptz not null default now(),
  azuriran     timestamptz not null default now()
);

-- ---------- Potencijali ----------
create table if not exists lider.potencijali (
  id          uuid primary key default gen_random_uuid(),
  autor_id    uuid not null references lider.profili(id),
  ustanova    text not null check (ustanova in ('IDSS','IMH')),
  oznaka      text not null check (char_length(btrim(oznaka)) between 2 and 40), -- anonimizirana oznaka, ne ime
  domen       text not null check (char_length(btrim(domen)) between 3 and 120),
  izvori      text check (izvori is null or char_length(btrim(izvori)) <= 1000),
  glas_djeteta text check (glas_djeteta is null or char_length(btrim(glas_djeteta)) <= 1000),
  cilj        text not null check (char_length(btrim(cilj)) between 3 and 500),
  plan_obogacivanja text check (plan_obogacivanja is null or char_length(btrim(plan_obogacivanja)) <= 1000),
  odgovorna   text check (odgovorna is null or char_length(btrim(odgovorna)) <= 120),
  pocetak     date,
  pregled     date,
  status      text not null default 'UOCAVANJE' check (status in ('UOCAVANJE','PLAN_DOGOVOREN','PRIMJENA','PREGLAD_4_8','ZATVORENO_UZ_RAZLOG')),
  dobrobit    text check (dobrobit is null or char_length(btrim(dobrobit)) <= 500),
  kreiran     timestamptz not null default now(),
  azuriran    timestamptz not null default now()
);

-- ---------- Tranzicije ----------
create table if not exists lider.tranzicije (
  kod   text primary key check (kod in ('IMH_PREDSKOLSKA','PRED_SKOSKA_I_RAZRED','IX_SREDNJA')),
  naziv text not null unique
);
insert into lider.tranzicije (kod, naziv) values
  ('IMH_PREDSKOLSKA',    'IMH → IDSS predškolska grupa'),
  ('PRED_SKOSKA_I_RAZRED','IDSS predškolska grupa → I razred'),
  ('IX_SREDNJA',         'IDSS IX razred → srednja škola')
on conflict (kod) do nothing;

create table if not exists lider.tranzicije_koraci (
  id            uuid primary key default gen_random_uuid(),
  autor_id      uuid not null references lider.profili(id),
  tranzicija    text not null references lider.tranzicije(kod) on delete cascade,
  godina        int  not null check (godina between 2024 and 2100),
  naziv         text not null check (char_length(btrim(naziv)) between 3 and 200),
  datum_plan    date,
  datum_real    date,
  status        text not null default 'PLANIRANO' check (status in ('PLANIRANO','U_TOKU','REALIZOVANO','OTKAZANO_UZ_RAZLOG')),
  dokaz         text check (dokaz is null or char_length(btrim(dokaz)) <= 500),
  napomena      text check (napomena is null or char_length(btrim(napomena)) <= 1000),
  kreiran       timestamptz not null default now(),
  azuriran      timestamptz not null default now()
);

-- ---------- Preporuke ----------
create table if not exists lider.preporuke (
  id               uuid primary key default gen_random_uuid(),
  autor_id         uuid not null references lider.profili(id),
  ustanova         text not null check (ustanova in ('IDSS','IMH','ZAJEDNICKO')),
  oblast           text not null check (char_length(btrim(oblast)) between 3 and 120),
  izvor_fakat      text not null check (char_length(btrim(izvor_fakat)) between 3 and 2000),
  opis_potrebe     text not null check (char_length(btrim(opis_potrebe)) between 3 and 2000),
  prioritet        text not null check (prioritet in ('NIZAK','SREDNJI','VISOK')),
  mjera            text not null check (char_length(btrim(mjera)) between 3 and 2000),
  odgovorna        text not null check (char_length(btrim(odgovorna)) between 2 and 120),
  rok              date,
  status           text not null default 'OTVORENA' check (status in ('OTVORENA','U_TOKU','CEKA_ODLUKU','BLOKIRANA','ZAVRSENA_CEKA_PROVJERU','PROVJERENA_ZATVORENA','OTKAZANA_UZ_RAZLOG')),
  dokaz            text check (dokaz is null or char_length(btrim(dokaz)) <= 1000),
  razlog_statusa   text check (razlog_statusa is null or char_length(btrim(razlog_statusa)) <= 1000),
  datum_zatvaranja date,
  kreiran          timestamptz not null default now(),
  azuriran         timestamptz not null default now()
);

-- ---------- Rizici ----------
create table if not exists lider.rizici (
  id            uuid primary key default gen_random_uuid(),
  autor_id      uuid not null references lider.profili(id),
  ustanova      text not null check (ustanova in ('IDSS','IMH','ZAJEDNICKO')),
  kategorija    text not null check (kategorija in ('RUTINSKO','PRIORITETNO','HITNO','ZASTITA_DJETETA')),
  opis          text not null check (char_length(btrim(opis)) between 3 and 2000),
  datum_uocen   date not null default current_date,
  status        text not null default 'OTVOREN' check (status in ('OTVOREN','U_POSTUPANJU','RJESEN','ZATVOREN_UZ_RAZLOG')),
  odgovorna     text check (odgovorna is null or char_length(btrim(odgovorna)) <= 120),
  sljedeci_korak text check (sljedeci_korak is null or char_length(btrim(sljedeci_korak)) <= 1000),
  rok           date,
  protokol_ref  text check (protokol_ref is null or char_length(btrim(protokol_ref)) <= 300),
  kreiran       timestamptz not null default now(),
  azuriran      timestamptz not null default now()
);

-- ---------- Pregledi 30/90/180 ----------
create table if not exists lider.pregledi (
  id         uuid primary key default gen_random_uuid(),
  autor_id   uuid not null references lider.profili(id),
  vrsta      text not null check (vrsta in ('D30','D90','D180')),
  datum      date not null,
  obuhvat    text check (obuhvat is null or char_length(btrim(obuhvat)) <= 1000),
  procjena   text check (procjena is null or char_length(btrim(procjena)) <= 2000),
  rezultati  text check (rezultati is null or char_length(btrim(rezultati)) <= 2000),
  problemi   text check (problemi is null or char_length(btrim(problemi)) <= 2000),
  korekcije  text check (korekcije is null or char_length(btrim(korekcije)) <= 2000),
  odluke     text check (odluke is null or char_length(btrim(odluke)) <= 2000),
  sljedeci_ciljevi text check (sljedeci_ciljevi is null or char_length(btrim(sljedeci_ciljevi)) <= 1000),
  kreiran    timestamptz not null default now(),
  unique (vrsta)
);

-- ---------- Revizorski trag ----------
create table if not exists lider.revizorski_trag (
  id         bigserial primary key,
  vrijeme    timestamptz not null default now(),
  aktor_id   uuid references lider.profili(id),
  akcija     text not null check (char_length(btrim(akcija)) between 3 and 60),
  entitet    text not null check (char_length(btrim(entitet)) between 3 and 60),
  entitet_id text,
  sazetak    jsonb not null default '{}'::jsonb
);

-- ---------- Pomoćne funkcije (kalendarska logika) ----------
create or replace function lider.radi_dan(p_datum date)
returns boolean language sql stable as $$
  select extract(dow from p_datum) not in (0,6)
     and not exists (select 1 from lider.neradni_dani n where n.datum = p_datum)
$$;

create or replace function lider.rok_podnosenja(p_godina int, p_mjesec int)
returns date language plpgsql stable as $$
declare
  v_dan int;
  v_d date;
begin
  select coalesce((vrijednost #>> '{}')::int, 5) into v_dan from lider.postavke where kljuc = 'rok_dan_sljedeceg_mjeseca';
  v_d := make_date(p_godina, p_mjesec, 1) + interval '1 month' + (v_dan - 1) * interval '1 day';
  v_d := v_d::date;
  while not lider.radi_dan(v_d) loop
    v_d := v_d + 1;
  end loop;
  return v_d;
end $$;

create or replace function lider.dodaj_radne_dane(p_od date, p_broj int)
returns date language plpgsql stable as $$
declare
  v_d date := p_od;
  v_preostalo int := p_broj;
begin
  while v_preostalo > 0 loop
    v_d := v_d + 1;
    if lider.radi_dan(v_d) then v_preostalo := v_preostalo - 1; end if;
  end loop;
  return v_d;
end $$;

create or replace function lider.trenutna_uloga()
returns text language sql stable security definer set search_path = lider, public as $$
  select p.uloga from lider.profili p where p.id = auth.uid() and p.aktivan
$$;

-- ---------- Seed KPI definicija (verzija 1, DEC-07) ----------
insert into lider.kpi_definicije (kod, naziv, ustanova, jedinica, cilj, formula, izvor) values
  ('PLAN_RAZVOJA', 'Početni plan pedagoškog razvoja s najmanje četiri prioriteta', 'ZAJEDNICKO', 'da/ne', 'Do 30. dana mandata', 'Dokaz plana postoji (1/0)', 'Evidencija aktivnosti + dokaz'),
  ('OPAZANJA', 'Opažanja nastave / odgojno-obrazovnog rada', 'IDSS', 'broj/mjesec', '≥ 4 mjesečno', 'realizovano / 4 × 100', 'Registar aktivnosti (OPAZANJE)'),
  ('OPAZANJA', 'Opažanja odgojno-obrazovnog rada', 'IMH', 'broj/mjesec', '≥ 4 mjesečno', 'realizovano / 4 × 100', 'Registar aktivnosti (OPAZANJE)'),
  ('KONSULTACIJE', 'Konsultacije s nastavnicima', 'IDSS', 'broj/mjesec', '≥ 4 mjesečno', 'realizovano / 4 × 100', 'Registar aktivnosti (KONSULTACIJA)'),
  ('KONSULTACIJE', 'Konsultacije s odgajateljima', 'IMH', 'broj/mjesec', '≥ 4 mjesečno', 'realizovano / 4 × 100', 'Registar aktivnosti (KONSULTACIJA)'),
  ('MENTORSKE_SESIJE', 'Mentorske sesije', 'IDSS', 'broj/mjesec', '≥ 4 mjesečno', 'sesije / 4 × 100', 'Registar mentorskih sesija'),
  ('MENTORSKE_SESIJE', 'Mentorske sesije', 'IMH', 'broj/mjesec', '≥ 4 mjesečno', 'sesije / 4 × 100', 'Registar mentorskih sesija'),
  ('OPAZANJA_RADA_PEDAGOGA', 'Opažanja rada mentorirane osobe', 'IDSS', 'broj/mjesec', '≥ 2 mjesečno', 'realizovano / 2 × 100', 'Registar mentorskih sesija (opazanja)'),
  ('OPAZANJA_RADA_PEDAGOGA', 'Opažanja rada mentorirane osobe', 'IMH', 'broj/mjesec', '≥ 2 mjesečno', 'realizovano / 2 × 100', 'Registar mentorskih sesija (opazanja)'),
  ('PREVENTIVNE', 'Preventivne aktivnosti', 'IDSS', 'broj/mjesec', '≥ 1 mjesečno', 'realizovano / 1 × 100', 'Registar aktivnosti (PREVENTIVA)'),
  ('PREVENTIVNE', 'Preventivne i razvojne aktivnosti', 'IMH', 'broj/mjesec', '≥ 2 mjesečno', 'realizovano / 2 × 100', 'Registar aktivnosti (PREVENTIVA)'),
  ('RADIONICA_STRUCNO', 'Radionica za stručne radnike', 'IDSS', 'broj/mjesec', '≥ 1 mjesečno', 'realizovano / 1 × 100', 'Registar radionica'),
  ('RADIONICA_STRUCNO', 'Radionica za stručne radnike', 'IMH', 'broj/mjesec', '≥ 1 mjesečno', 'realizovano / 1 × 100', 'Registar radionica'),
  ('PREPORUKE_STATUS', 'Preporuke s dokumentovanim statusom', 'ZAJEDNICKO', '%', '≥ 80 %', 'sa statusom / sve otvorene × 100', 'Registar preporuka'),
  ('RODITELJSKE_KONSULTACIJE', 'Roditeljske konsultacije realizovane ili pravovremeno ponovo zakazane', 'IDSS', '%', '≥ 90 %', 'realizovane / zakazane × 100', 'Registar aktivnosti (RODITELJI)'),
  ('RODITELJSKE_KONSULTACIJE', 'Roditeljske konsultacije realizovane ili pravovremeno ponovo zakazane', 'IMH', '%', '≥ 90 %', 'realizovane / zakazane × 100', 'Registar aktivnosti (RODITELJI)'),
  ('IZVJESTAJ_NA_VRIJEME', 'Mjesečni izvještaj predat u roku', 'ZAJEDNICKO', 'da/ne', 'Da', 'na vrijeme / 1 × 100', 'Status izvještaja i rok_podnosenja')
on conflict (kod, ustanova) do nothing;
