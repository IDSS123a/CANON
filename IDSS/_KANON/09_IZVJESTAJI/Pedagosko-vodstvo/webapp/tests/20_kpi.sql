-- =====================================================================
-- 20_kpi.sql — KPI calculation assertions (idss_pv_obracun).
-- Run as database owner AFTER supabase/ALL_001-003.sql. All data changes
-- happen in a transaction that is rolled back.
-- Rules under test (mandat §6.2, DEC-07):
--   - zeleno >= 80 %, zuto 50–79 %, crveno < 50 %
--   - N/A and MISSING_DATA are excluded from the denominator
--   - Safety & Compliance Override via kpi_rezultati.kritican_propust
-- =====================================================================

create or replace function pg_temp.assert(p_uslov boolean, p_poruka text)
returns void language plpgsql as $$
begin
  if not p_uslov then raise exception 'ASSERT FAILED: %', p_poruka; end if;
end $$;

begin;

  delete from lider.kpi_rezultati where godina = 2026 and mjesec = 1;

  -- OK row: 2 of >= 4 -> 50 %, nazivnik 4
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak)
  values ('OPAZANJA', 'IDSS', 2026, 1, 2, 'OK');

  -- N/A row: excluded from numerator AND denominator
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak, razlog)
  values ('KONSULTACIJE', 'IDSS', 2026, 1, null, 'N/A', 'TEST: neprimjenjivo');

  -- MISSING_DATA row: excluded as well
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak)
  values ('MENTORSKE_SESIJE', 'IMH', 2026, 1, null, 'MISSING_DATA');

  -- da/ne row (jedinica = 'da/ne'): 1 -> 100 %, nazivnik 1
  insert into lider.kpi_rezultati (kod, ustanova, godina, mjesec, stvarno, znak)
  values ('IZVJESTAJ_NA_VRIJEME', 'ZAJEDNICKO', 2026, 1, 1, 'OK');

  do $$
  declare r jsonb; z int;
  begin
    r := lider.idss_pv_obracun(2026, 1);
    perform pg_temp.assert((r->>'kritican_propust')::boolean = false, 'bez kritickog propusta');

    -- numerator = 50 + 100 = 150, denominator = 4 + 1 = 5 -> 30 %
    perform pg_temp.assert((r->>'ukupno')::int = 30,
      'ukupno = (50 + 100) / (4 + 1) = 30 % (N/A i MISSING_DATA iskljuceni), dobijeno ' || coalesce(r->>'ukupno','NULL'));

    select count(*) into z from jsonb_to_recordset(r->'stavke')
      as x(kod text, ustanova text, procent numeric)
      where kod in ('KONSULTACIJE','MENTORSKE_SESIJE') and procent is not null;
    perform pg_temp.assert(z = 0, 'N/A i MISSING_DATA stavke imaju NULL procent');
  end $$;

  -- Safety & Compliance Override: any kritican_propust flips the flag
  update lider.kpi_rezultati set kritican_propust = true
   where kod = 'OPAZANJA' and ustanova = 'IDSS' and godina = 2026 and mjesec = 1;

  do $$
  declare r jsonb;
  begin
    r := lider.idss_pv_obracun(2026, 1);
    perform pg_temp.assert((r->>'kritican_propust')::boolean = true,
      'Safety & Compliance Override: kritican_propust = true');
    perform pg_temp.assert((r->>'ukupno')::int = 30, 'override ne mijenja procenat');
  end $$;

rollback;

select '20_kpi.sql: SVE ASERCIJE PROSLE' as rezultat;
