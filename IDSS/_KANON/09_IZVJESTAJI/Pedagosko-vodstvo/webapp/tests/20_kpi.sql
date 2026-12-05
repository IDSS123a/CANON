-- =====================================================================
-- 20_kpi.sql — obračun KPI (lider.idss_pv_obracun), odluka direktora D1(a).
-- Pokreće se kao vlasnik baze POSLIJE supabase/ALL_001-005.sql (testna baza
-- s okvirom tests/00_okvir.sql). Sve izmjene su u transakciji koja se poništava.
-- Pravila (mandat §6.2, DEC-07, D1a — revizija 05.12.2026.):
--   - ispunjenost pokazatelja: da/ne → 0/100; cilj „≥ N …“ → stvarno / N × 100; najviše 100 %
--   - ukupno = prosjek ispunjenosti primjenjivih pokazatelja (zaokružen)
--   - N/A i MISSING_DATA ne ulaze u obračun (ne računaju se kao nula)
--   - Safety & Compliance Override: kritican_propust ne mijenja procenat, ali se prijavljuje
--   - obračun vidi samo lider ili direktor
-- =====================================================================

create or replace function pg_temp.assert(p_uslov boolean, p_poruka text)
returns void language plpgsql as $$
begin
  if not p_uslov then raise exception 'ASSERT FAILED: %', p_poruka; end if;
end $$;

create or replace function pg_temp.procent(r jsonb, p_kod text, p_ust text)
returns numeric language sql as $$
  select (x->>'procent')::numeric from jsonb_array_elements(r->'stavke') x
   where x->>'kod' = p_kod and x->>'ustanova' = p_ust
$$;

begin;

  -- sintetički lider (identitet kao u PostgREST-u)
  insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000000a1', 'kpi.test@primjer.invalid');
  insert into lider.profili (id, ime, uloga, datum_pocetka)
  values ('00000000-0000-4000-8000-0000000000a1', 'KPI Test', 'lider', date '2027-01-04');

  -- bez identiteta: obračun nije dostupan
  do $$
  begin
    perform set_config('request.jwt.claim.sub', '', true);
    perform pg_temp.assert(lider.idss_pv_obracun(2026, 1) is null, 'bez prijave obračun vraća NULL');
  end $$;

  do $$ begin perform set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-0000000000a1', true); end $$;

  delete from lider.kpi_rezultati where godina = 2026 and mjesec = 1;

  -- prazan mjesec: ukupno nije dostupno
  do $$
  declare r jsonb;
  begin
    r := lider.idss_pv_obracun(2026, 1);
    perform pg_temp.assert(r->'ukupno' = 'null'::jsonb, 'bez rezultata ukupno je NULL, dobijeno ' || coalesce(r->>'ukupno', 'NULL'));
  end $$;

  -- OK: 2 od ≥ 4 mjesečno → 50 %
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak)
  values ('OPAZANJA', 'IDSS', 2026, 1, 2, 'OK');
  -- N/A: van obračuna
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak, razlog)
  values ('KONSULTACIJE', 'IDSS', 2026, 1, null, 'N/A', 'TEST: neprimjenjivo');
  -- MISSING_DATA: van obračuna
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak)
  values ('MENTORSKE_SESIJE', 'IMH', 2026, 1, null, 'MISSING_DATA');
  -- da/ne: 1 → 100 %
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak)
  values ('IZVJESTAJ_NA_VRIJEME', 'ZAJEDNICKO', 2026, 1, 1, 'OK');

  do $$
  declare r jsonb; z int;
  begin
    r := lider.idss_pv_obracun(2026, 1);
    perform pg_temp.assert((r->>'kritican_propust')::boolean = false, 'bez kritičnog propusta');
    perform pg_temp.assert(pg_temp.procent(r, 'OPAZANJA', 'IDSS') = 50, 'OPAZANJA 2 od 4 = 50 %, dobijeno ' || coalesce(pg_temp.procent(r, 'OPAZANJA', 'IDSS')::text, 'NULL'));
    perform pg_temp.assert(pg_temp.procent(r, 'IZVJESTAJ_NA_VRIJEME', 'ZAJEDNICKO') = 100, 'da/ne: 1 = 100 %');
    -- primjer iz odluke D1: (50 + 100) / 2 = 75 %
    perform pg_temp.assert((r->>'ukupno')::int = 75,
      'ukupno = prosjek (50, 100) = 75 % (N/A i MISSING_DATA isključeni), dobijeno ' || coalesce(r->>'ukupno', 'NULL'));
    select count(*) into z from jsonb_to_recordset(r->'stavke') as x(kod text, ustanova text, procent numeric)
      where kod in ('KONSULTACIJE', 'MENTORSKE_SESIJE') and procent is not null;
    perform pg_temp.assert(z = 0, 'N/A i MISSING_DATA stavke imaju NULL procent');
  end $$;

  -- premašen cilj se ograničava na 100 %; dodatni ispunjen pokazatelj ne smije SMANJITI ukupno
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak)
  values ('OPAZANJA', 'IMH', 2026, 1, 8, 'OK');
  do $$
  declare r jsonb;
  begin
    r := lider.idss_pv_obracun(2026, 1);
    perform pg_temp.assert(pg_temp.procent(r, 'OPAZANJA', 'IMH') = 100, '8 od 4 = najviše 100 %');
    perform pg_temp.assert((r->>'ukupno')::int = 83, 'prosjek (50, 100, 100) = 83 %, dobijeno ' || coalesce(r->>'ukupno', 'NULL'));
  end $$;

  -- procentni cilj: 72 % uz cilj ≥ 80 % → 90 % ispunjenosti; 95 % → 100 %
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak)
  values ('PREPORUKE_STATUS', 'ZAJEDNICKO', 2026, 1, 72, 'OK'),
         ('RODITELJSKE_KONSULTACIJE', 'IDSS', 2026, 1, 95, 'OK');
  -- različiti ciljevi: ≥ 2 mjesečno (1 → 50 %), ≥ 1 mjesečno (0 → 0 %), da/ne 0 → 0 %
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak)
  values ('PREVENTIVNE', 'IMH', 2026, 1, 1, 'OK'),
         ('RADIONICA_STRUCNO', 'IDSS', 2026, 1, 0, 'OK'),
         ('PLAN_RAZVOJA', 'ZAJEDNICKO', 2026, 1, 0, 'OK');
  do $$
  declare r jsonb;
  begin
    r := lider.idss_pv_obracun(2026, 1);
    perform pg_temp.assert(pg_temp.procent(r, 'PREPORUKE_STATUS', 'ZAJEDNICKO') = 90, '72 % uz cilj 80 % = 90 %');
    perform pg_temp.assert(pg_temp.procent(r, 'RODITELJSKE_KONSULTACIJE', 'IDSS') = 100, '95 % uz cilj 90 % = 100 %');
    perform pg_temp.assert(pg_temp.procent(r, 'PREVENTIVNE', 'IMH') = 50, 'IMH preventiva 1 od 2 = 50 %');
    perform pg_temp.assert(pg_temp.procent(r, 'RADIONICA_STRUCNO', 'IDSS') = 0, '0 od 1 = 0 %');
    perform pg_temp.assert(pg_temp.procent(r, 'PLAN_RAZVOJA', 'ZAJEDNICKO') = 0, 'da/ne: 0 = 0 %');
    -- (50 + 100 + 100 + 90 + 100 + 50 + 0 + 0) / 8 = 61,25 → 61
    perform pg_temp.assert((r->>'ukupno')::int = 61, 'prosjek 8 pokazatelja = 61 %, dobijeno ' || coalesce(r->>'ukupno', 'NULL'));
    perform pg_temp.assert((r->>'prag_zeleno')::int = 80 and (r->>'prag_zuto')::int = 50, 'pragovi 80/50');
  end $$;

  -- Safety & Compliance Override
  update lider.kpi_rezultati set kritican_propust = true
   where kod = 'OPAZANJA' and ustanova = 'IDSS' and godina = 2026 and mjesec = 1;
  do $$
  declare r jsonb;
  begin
    r := lider.idss_pv_obracun(2026, 1);
    perform pg_temp.assert((r->>'kritican_propust')::boolean = true, 'Safety & Compliance Override: kritican_propust = true');
    perform pg_temp.assert((r->>'ukupno')::int = 61, 'override ne mijenja procenat');
  end $$;

  -- drugi mjesec ostaje nezavisan
  do $$
  begin
    perform pg_temp.assert((lider.idss_pv_obracun(2026, 2)->>'kritican_propust')::boolean = false, 'drugi mjesec bez propusta');
  end $$;

rollback;

select '20_kpi.sql: SVE ASERCIJE PROSLE' as rezultat;
