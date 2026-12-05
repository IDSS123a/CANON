-- =====================================================================
-- IDSS Pedagoško vodstvo — 005 SIGURNOST, PREDAJA I OBRAČUN KPI
-- Faza IV (revizija 05.12.2026.), plan S-1, odluke direktora D1(a) i D2 (ne).
-- Pokreće se kao vlasnik baze POSLIJE 001–004. Idempotentno (može se ponoviti).
-- Ne mijenja podatke: samo definicije funkcija i prava pristupa.
-- Povrat: supabase/005_povrat.sql.
--
-- Sadržaj:
--  1. Ulazne tačke public.idss_pv_* postaju SECURITY DEFINER (search_path ''),
--     šema lider se potpuno zatvara za anon i authenticated (PV-02).
--  2. Sve funkcije šeme lider: search_path = lider, pg_temp (bez public).
--  3. Uloga admin: samo profil i tehničke postavke; nema pristupa izvještajima
--     ni registrima (odluka D2: ne) (PV-03).
--  4. Predaja izvještaja: ispravljena provjera rezultata validacije i obavezna polja
--     usklađena s obrascem (B, E, N) (PV-08).
--  5. Ukupni KPI procenat = prosječna ispunjenost primjenjivih pokazatelja,
--     svaki najviše 100 % (odluka D1a); N/A i MISSING_DATA van obračuna (PV-01).
-- =====================================================================

-- ---------- 2. Pomoćne funkcije: fiksiran search_path ----------
alter function lider.radi_dan(date)                    set search_path = lider, pg_temp;
alter function lider.rok_podnosenja(int, int)          set search_path = lider, pg_temp;
alter function lider.dodaj_radne_dane(date, int)       set search_path = lider, pg_temp;
alter function lider.trenutna_uloga()                  set search_path = lider, pg_temp;
alter function lider.idss_pv_profil()                  set search_path = lider, pg_temp;
alter function lider.idss_pv_vrati(int, int, text)     set search_path = lider, pg_temp;
alter function lider.idss_pv_odobri(int, int, int)    set search_path = lider, pg_temp;
alter function lider.idss_pv_registar_upis(text, jsonb) set search_path = lider, pg_temp;
alter function lider.idss_pv_registar_brisi(text, uuid, text) set search_path = lider, pg_temp;
alter function lider.idss_pv_dodaj_profil(text, text, text, date) set search_path = lider, pg_temp;

-- ---------- 3. Početna: samo lider i direktor ----------
create or replace function lider.idss_pv_pocetna(p_godina int, p_mjesec int)
returns jsonb language plpgsql stable security definer set search_path = lider, pg_temp as $$
declare
  v_rola text := lider.trenutna_uloga();
  v_izv lider.izvjestaji%rowtype;
  v_rez jsonb;
begin
  if v_rola is null or v_rola not in ('lider','direktor') then
    return jsonb_build_object('ok', false, 'kod', 'NEOVLASTEN', 'poruka', 'Pristup nije dozvoljen.');
  end if;
  if p_godina is null or p_mjesec is null or p_mjesec not between 1 and 12 then
    return jsonb_build_object('ok', false, 'kod', 'PARAMETAR', 'poruka', 'Neispravan period.');
  end if;
  select * into v_izv from lider.izvjestaji where godina = p_godina and mjesec = p_mjesec;

  select jsonb_build_object(
    'izvjestaj', case when v_izv.id is null then null else jsonb_build_object(
      'status', v_izv.status, 'rok_podnosenja', v_izv.rok_podnosenja, 'rok_dopune', v_izv.rok_dopune,
      'na_vrijeme', v_izv.na_vrijeme, 'ciklus', v_izv.ciklus, 'revizija', v_izv.revizija,
      'direktor_napomena', v_izv.direktor_napomena) end,
    'aktivnosti', (select jsonb_build_object(
        'IDSS_plan', count(*) filter (where ustanova = 'IDSS' and planirano),
        'IDSS_real', count(*) filter (where ustanova = 'IDSS' and not planirano),
        'IMH_plan',  count(*) filter (where ustanova = 'IMH' and planirano),
        'IMH_real',  count(*) filter (where ustanova = 'IMH' and not planirano),
        'ZAJEDNICKO_real', count(*) filter (where ustanova = 'ZAJEDNICKO' and not planirano))
      from lider.aktivnosti a where a.godina = p_godina and a.mjesec = p_mjesec),
    'kpi', lider.idss_pv_obracun(p_godina, p_mjesec),
    'preporuke', (select jsonb_build_object(
        'otvorene', count(*) filter (where status in ('OTVORENA','U_TOKU','BLOKIRANA')),
        'ceka_odluku', count(*) filter (where status = 'CEKA_ODLUKU'),
        'istekao_rok', count(*) filter (where rok < current_date and status not in ('PROVJERENA_ZATVORENA','OTKAZANA_UZ_RAZLOG')))
      from lider.preporuke),
    'rizici', (select jsonb_build_object(
        'hitno', count(*) filter (where kategorija = 'HITNO' and status not in ('RJESEN','ZATVOREN_UZ_RAZLOG')),
        'zastita', count(*) filter (where kategorija = 'ZASTITA_DJETETA' and status not in ('RJESEN','ZATVOREN_UZ_RAZLOG')),
        'prioritetno', count(*) filter (where kategorija = 'PRIORITETNO' and status not in ('RJESEN','ZATVOREN_UZ_RAZLOG')))
      from lider.rizici),
    'rok_podnosenja', lider.rok_podnosenja(p_godina, p_mjesec),
    'pregledi', (select coalesce(jsonb_agg(jsonb_build_object('vrsta', vrsta, 'datum', datum) order by vrsta), '[]'::jsonb) from lider.pregledi),
    'datum_pocetka', (select datum_pocetka from lider.profili where id = auth.uid())
  ) into v_rez;

  return jsonb_build_object('ok', true, 'kod', 'U_REDU', 'poruka', '', 'podaci', v_rez);
end $$;

-- ---------- 3. Izvještaj: samo lider i direktor ----------
create or replace function lider.idss_pv_izvjestaj(p_godina int, p_mjesec int)
returns jsonb language plpgsql stable security definer set search_path = lider, pg_temp as $$
declare
  v_rola text := lider.trenutna_uloga();
  v_izv lider.izvjestaji%rowtype;
begin
  if v_rola is null or v_rola not in ('lider','direktor') then
    return jsonb_build_object('ok', false, 'kod', 'NEOVLASTEN', 'poruka', 'Pristup nije dozvoljen.');
  end if;
  if p_godina is null or p_mjesec is null or p_mjesec not between 1 and 12 then
    return jsonb_build_object('ok', false, 'kod', 'PARAMETAR', 'poruka', 'Neispravan period.');
  end if;
  select * into v_izv from lider.izvjestaji where godina = p_godina and mjesec = p_mjesec;
  return jsonb_build_object('ok', true, 'kod', 'U_REDU', 'poruka', '',
    'izvjestaj', case when v_izv.id is null then null else to_jsonb(v_izv) end,
    'snimci', case when v_izv.id is null then '[]'::jsonb else
      coalesce((select jsonb_agg(jsonb_build_object('ciklus', ciklus, 'snimljeno_u', snimljeno_u)
                    order by ciklus) from lider.izvjestaj_snimci where izvjestaj_id = v_izv.id), '[]'::jsonb) end,
    'aktivnosti', coalesce((select jsonb_agg(to_jsonb(a) order by a.kreiran) from lider.aktivnosti a
                    where a.godina = p_godina and a.mjesec = p_mjesec), '[]'::jsonb),
    'kpi', coalesce((select jsonb_agg(to_jsonb(k) order by k.kod, k.ustanova) from lider.kpi_rezultati k
                    where k.godina = p_godina and k.mjesec = p_mjesec), '[]'::jsonb));
end $$;

-- ---------- 3. Nacrt: samo lider ----------
create or replace function lider.idss_pv_spremi_nacrt(p_godina int, p_mjesec int, p_sadrzaj jsonb, p_revizija int, p_zahtjev uuid)
returns jsonb language plpgsql security definer set search_path = lider, pg_temp as $$
declare
  v_rola text := lider.trenutna_uloga();
  v_izv lider.izvjestaji%rowtype;
begin
  if v_rola is null then return jsonb_build_object('ok', false, 'kod', 'NEOVLASTEN', 'poruka', 'Pristup nije dozvoljen.'); end if;
  if v_rola <> 'lider' then return jsonb_build_object('ok', false, 'kod', 'NEOVLASTEN', 'poruka', 'Samo lider uređuje nacrt.'); end if;
  if p_godina is null or p_mjesec is null or p_mjesec not between 1 and 12 then
    return jsonb_build_object('ok', false, 'kod', 'PARAMETAR', 'poruka', 'Neispravan period.'); end if;
  if p_sadrzaj is null or jsonb_typeof(p_sadrzaj) <> 'object' then
    return jsonb_build_object('ok', false, 'kod', 'PARAMETAR', 'poruka', 'Sadržaj nije ispravan.'); end if;

  select * into v_izv from lider.izvjestaji where godina = p_godina and mjesec = p_mjesec for update;
  if v_izv.id is null then
    insert into lider.izvjestaji (autor_id, godina, mjesec, status, sadrzaj, revizija, posljednji_zahtjev, rok_podnosenja)
    values (auth.uid(), p_godina, p_mjesec, 'nacrt', p_sadrzaj, 1, p_zahtjev, lider.rok_podnosenja(p_godina, p_mjesec))
    returning * into v_izv;
  else
    if v_izv.status not in ('nacrt','vracen') then
      return jsonb_build_object('ok', false, 'kod', 'ZAKLJUCANO', 'poruka', 'Izvještaj je predat i ne može se tiho mijenjati.');
    end if;
    if p_revizija is distinct from v_izv.revizija then
      return jsonb_build_object('ok', false, 'kod', 'ZASTARJELO', 'poruka', 'Nacrt je istovremeno izmijenjen. Osvježite stranicu i spojite izmjene.');
    end if;
    if p_zahtjev is not null and p_zahtjev = v_izv.posljednji_zahtjev then
      return jsonb_build_object('ok', true, 'kod', 'VEC_SAUVANO', 'poruka', 'Zahtjev je već obrađen.', 'revizija', v_izv.revizija);
    end if;
    update lider.izvjestaji set sadrzaj = p_sadrzaj, revizija = revizija + 1, posljednji_zahtjev = p_zahtjev,
           azuriran = now(), rok_dopune = case when v_izv.status = 'vracen' then v_izv.rok_dopune else null end
    where id = v_izv.id returning * into v_izv;
  end if;

  insert into lider.revizorski_trag (aktor_id, akcija, entitet, entitet_id, sazetak)
  values (auth.uid(), 'SPREMI_NACRT', 'izvjestaj', v_izv.id::text,
          jsonb_build_object('godina', p_godina, 'mjesec', p_mjesec, 'revizija', v_izv.revizija));
  return jsonb_build_object('ok', true, 'kod', 'U_REDU', 'poruka', 'Nacrt je sačuvan.', 'revizija', v_izv.revizija);
end $$;

-- ---------- 4. Validacija predaje: obavezna polja obrasca ----------
-- B: postignuća i prioriteti; E: najmanje jedan popunjen analitički red; N: opća procjena i fokus.
-- Ista pravila provjerava i preglednik (logika.js, nedostajuObavezna).
create or replace function lider.idss_pv_validiraj(p_sadrzaj jsonb)
returns jsonb language plpgsql stable security definer set search_path = lider, pg_temp as $$
declare
  v_polja text[] := '{}';
begin
  if btrim(coalesce(p_sadrzaj #>> '{B,postignuca}', '')) = '' then v_polja := array_append(v_polja, 'B_postignuca'); end if;
  if btrim(coalesce(p_sadrzaj #>> '{B,prioriteti}', '')) = '' then v_polja := array_append(v_polja, 'B_prioriteti'); end if;
  if coalesce(jsonb_typeof(p_sadrzaj -> 'E'), '') <> 'array'
     or not exists (select 1 from jsonb_array_elements(p_sadrzaj -> 'E') r
                    where jsonb_typeof(r) = 'object'
                      and exists (select 1 from jsonb_each_text(r) e where btrim(coalesce(e.value, '')) <> '')) then
    v_polja := array_append(v_polja, 'E_harmonizacija'); end if;
  if btrim(coalesce(p_sadrzaj #>> '{N,opca_procjena}', '')) = '' then v_polja := array_append(v_polja, 'N_opca_procjena'); end if;
  if btrim(coalesce(p_sadrzaj #>> '{N,fokus_narednog}', '')) = '' then v_polja := array_append(v_polja, 'N_fokus_narednog'); end if;
  return jsonb_build_object('ok', cardinality(v_polja) = 0, 'polja', to_jsonb(v_polja));
end $$;

-- ---------- 3./4. Podnošenje: samo lider; ispravna provjera validacije ----------
create or replace function lider.idss_pv_podnesi(p_godina int, p_mjesec int, p_revizija int, p_zahtjev uuid)
returns jsonb language plpgsql security definer set search_path = lider, pg_temp as $$
declare
  v_rola text := lider.trenutna_uloga();
  v_izv lider.izvjestaji%rowtype;
  v_valid jsonb;
begin
  if v_rola is null then return jsonb_build_object('ok', false, 'kod', 'NEOVLASTEN', 'poruka', 'Pristup nije dozvoljen.'); end if;
  if v_rola <> 'lider' then return jsonb_build_object('ok', false, 'kod', 'NEOVLASTEN', 'poruka', 'Samo lider podnosi izvještaj.'); end if;

  select * into v_izv from lider.izvjestaji where godina = p_godina and mjesec = p_mjesec for update;
  if v_izv.id is null then return jsonb_build_object('ok', false, 'kod', 'NE_POSTOJI', 'poruka', 'Nacrt ne postoji.'); end if;
  if p_zahtjev is not null and p_zahtjev = v_izv.posljednji_zahtjev and v_izv.status = 'podnesen' then
    return jsonb_build_object('ok', true, 'kod', 'VEC_PODNESENO', 'poruka', 'Izvještaj je već podnesen.', 'ciklus', v_izv.ciklus); end if;
  if v_izv.status not in ('nacrt','vracen') then
    return jsonb_build_object('ok', false, 'kod', 'STATUS', 'poruka', 'Izvještaj nije u stanju za podnošenje.'); end if;
  if p_revizija is distinct from v_izv.revizija then
    return jsonb_build_object('ok', false, 'kod', 'ZASTARJELO', 'poruka', 'Sadržaj je promijenjen. Sačuvajte nacrt pa pokušajte ponovo.'); end if;

  v_valid := lider.idss_pv_validiraj(v_izv.sadrzaj);
  if not coalesce((v_valid ->> 'ok')::boolean, false) then
    return jsonb_build_object('ok', false, 'kod', 'VALIDACIJA', 'poruka', 'Obavezna polja nisu popunjena.', 'polja', v_valid -> 'polja');
  end if;

  insert into lider.izvjestaj_snimci (izvjestaj_id, ciklus, sadrzaj, snimio_id)
  values (v_izv.id, v_izv.ciklus + 1, v_izv.sadrzaj, auth.uid());

  update lider.izvjestaji set status = 'podnesen', ciklus = ciklus + 1, podnesen_u = now(),
         posljednji_zahtjev = p_zahtjev, na_vrijeme = (current_date <= rok_podnosenja),
         rok_dopune = case when status = 'vracen' then null else rok_dopune end
  where id = v_izv.id returning * into v_izv;

  insert into lider.revizorski_trag (aktor_id, akcija, entitet, entitet_id, sazetak)
  values (auth.uid(), 'PODNESENO', 'izvjestaj', v_izv.id::text,
          jsonb_build_object('godina', p_godina, 'mjesec', p_mjesec, 'ciklus', v_izv.ciklus, 'na_vrijeme', v_izv.na_vrijeme));
  return jsonb_build_object('ok', true, 'kod', 'U_REDU', 'poruka', 'Izvještaj je podnesen.', 'ciklus', v_izv.ciklus, 'na_vrijeme', v_izv.na_vrijeme);
end $$;

-- ---------- 3. Zaključavanje: samo direktor ----------
create or replace function lider.idss_pv_zakljucaj(p_godina int, p_mjesec int)
returns jsonb language plpgsql security definer set search_path = lider, pg_temp as $$
declare
  v_rola text := lider.trenutna_uloga();
  v_izv lider.izvjestaji%rowtype;
begin
  if v_rola is null then return jsonb_build_object('ok', false, 'kod', 'NEOVLASTEN', 'poruka', 'Pristup nije dozvoljen.'); end if;
  if v_rola <> 'direktor' then return jsonb_build_object('ok', false, 'kod', 'NEOVLASTEN', 'poruka', 'Samo direktor zaključava period.'); end if;

  select * into v_izv from lider.izvjestaji where godina = p_godina and mjesec = p_mjesec for update;
  if v_izv.id is null or v_izv.status <> 'odobren' then
    return jsonb_build_object('ok', false, 'kod', 'STATUS', 'poruka', 'Samo odobren izvještaj se može zaključati.'); end if;

  update lider.izvjestaji set status = 'zakljucan', zakljucan_u = now() where id = v_izv.id returning * into v_izv;
  insert into lider.revizorski_trag (aktor_id, akcija, entitet, entitet_id, sazetak)
  values (auth.uid(), 'ZAKLJUCANO', 'izvjestaj', v_izv.id::text,
          jsonb_build_object('godina', p_godina, 'mjesec', p_mjesec));
  return jsonb_build_object('ok', true, 'kod', 'U_REDU', 'poruka', 'Period je zaključan.');
end $$;

-- ---------- 3. Registar (čitanje): samo lider i direktor (D2: admin ne čita registre) ----------
create or replace function lider.idss_pv_registar(p_tabela text, p_godina int, p_mjesec int)
returns jsonb language plpgsql stable security definer set search_path = lider, pg_temp as $$
declare
  v_rola text := lider.trenutna_uloga();
  v_god int := coalesce(p_godina, 2024);
  v_mj int := coalesce(p_mjesec, 1);
begin
  if v_rola is null or v_rola not in ('lider','direktor') then
    return jsonb_build_object('ok', false, 'kod', 'NEOVLASTEN', 'poruka', 'Pristup nije dozvoljen.');
  end if;
  case p_tabela
    when 'aktivnosti' then
      return jsonb_build_object('ok', true, 'podaci',
        coalesce((select jsonb_agg(to_jsonb(a) order by a.kreiran) from lider.aktivnosti a
                  where (p_godina is null or (a.godina = v_god and a.mjesec = v_mj))), '[]'::jsonb));
    when 'kpi_rezultati' then
      return jsonb_build_object('ok', true, 'podaci',
        coalesce((select jsonb_agg(to_jsonb(k) order by k.kod, k.ustanova) from lider.kpi_rezultati k
                  where (p_godina is null or (k.godina = v_god and k.mjesec = v_mj))), '[]'::jsonb));
    when 'mentorske_sesije' then
      return jsonb_build_object('ok', true, 'podaci',
        coalesce((select jsonb_agg(to_jsonb(s) order by s.datum desc) from lider.mentorske_sesije s), '[]'::jsonb));
    when 'radionice' then
      return jsonb_build_object('ok', true, 'podaci',
        coalesce((select jsonb_agg(to_jsonb(r) order by r.datum desc) from lider.radionice r), '[]'::jsonb));
    when 'potencijali' then
      return jsonb_build_object('ok', true, 'podaci',
        coalesce((select jsonb_agg(to_jsonb(p) order by p.kreiran desc) from lider.potencijali p), '[]'::jsonb));
    when 'tranzicije_koraci' then
      return jsonb_build_object('ok', true, 'podaci',
        coalesce((select jsonb_agg(to_jsonb(t) order by t.tranzicija, t.godina, t.kreiran) from lider.tranzicije_koraci t), '[]'::jsonb));
    when 'preporuke' then
      return jsonb_build_object('ok', true, 'podaci',
        coalesce((select jsonb_agg(to_jsonb(p) order by p.kreiran desc) from lider.preporuke p), '[]'::jsonb));
    when 'rizici' then
      return jsonb_build_object('ok', true, 'podaci',
        coalesce((select jsonb_agg(to_jsonb(r) order by r.datum_uocen desc) from lider.rizici r), '[]'::jsonb));
    when 'pregledi' then
      return jsonb_build_object('ok', true, 'podaci',
        coalesce((select jsonb_agg(to_jsonb(p) order by p.vrsta) from lider.pregledi p), '[]'::jsonb));
    else
      return jsonb_build_object('ok', false, 'kod', 'TABELA', 'poruka', 'Nepoznata tabela.');
  end case;
end $$;

-- ---------- 5. Obračun KPI (odluka D1a) ----------
-- Ispunjenost pokazatelja (svaki najviše 100 %):
--   * jedinica da/ne:          stvarno ≥ 1 → 100, inače 0
--   * cilj „≥ N …“ (mjesečni broj ili procenat): stvarno / N × 100
-- N/A, MISSING_DATA i prazna vrijednost: van obračuna (ne računaju se kao nula).
-- Ukupno = zaokružen prosjek ispunjenosti primjenjivih pokazatelja.
-- Safety & Compliance Override: kritican_propust označava direktan neuspjeh nezavisno od procenta.
create or replace function lider.idss_pv_obracun(p_godina int, p_mjesec int)
returns jsonb language plpgsql stable security definer set search_path = lider, pg_temp as $$
declare
  v_rola text := lider.trenutna_uloga();
  v_prag_zeleno int := 80;
  v_prag_zuto int := 50;
  v_stavke jsonb;
  v_ukupno numeric;
begin
  if v_rola is null or v_rola not in ('lider','direktor') then
    return null;
  end if;
  select coalesce((vrijednost #>> '{}')::int, 80) into v_prag_zeleno from lider.postavke where kljuc = 'prag_zeleno';
  select coalesce((vrijednost #>> '{}')::int, 50) into v_prag_zuto from lider.postavke where kljuc = 'prag_zuto';

  with x as (
    select k.kod, k.ustanova, k.stvarno, k.znak, k.kritican_propust, d.cilj,
      nullif(replace(substring(d.cilj from '^≥\s*([0-9]+(?:[.,][0-9]+)?)'), ',', '.'), '')::numeric as cilj_broj,
      d.jedinica
    from lider.kpi_definicije d
    join lider.kpi_rezultati k on k.kod = d.kod and k.ustanova = d.ustanova
    where d.aktivan and k.godina = p_godina and k.mjesec = p_mjesec
  ), y as (
    select x.*,
      case
        when x.znak <> 'OK' or x.stvarno is null then null
        when x.jedinica = 'da/ne' then case when x.stvarno >= 1 then 100.0 else 0.0 end
        when x.cilj_broj > 0 then round(least(100.0, x.stvarno / x.cilj_broj * 100), 2)
        else null
      end as procent
    from x
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'kod', kod, 'ustanova', ustanova, 'cilj', cilj, 'stvarno', stvarno, 'znak', znak,
           'procent', procent, 'kritican_propust', kritican_propust) order by kod, ustanova), '[]'::jsonb),
         round(avg(procent))
    into v_stavke, v_ukupno
    from y;

  return jsonb_build_object(
    'stavke', v_stavke,
    'ukupno', v_ukupno,
    'kritican_propust', exists (select 1 from lider.kpi_rezultati
                                where godina = p_godina and mjesec = p_mjesec and kritican_propust),
    'prag_zeleno', v_prag_zeleno, 'prag_zuto', v_prag_zuto);
end $$;

-- ---------- 1. Javne ulazne tačke: SECURITY DEFINER, prazan search_path ----------
-- Identitet pozivaoca ostaje auth.uid() (JWT); unutrašnje funkcije same provjeravaju ulogu.
create or replace function public.idss_pv_profil()
returns jsonb language sql stable security definer set search_path = '' as
$$ select lider.idss_pv_profil(); $$;

create or replace function public.idss_pv_pocetna(p_godina int, p_mjesec int)
returns jsonb language sql stable security definer set search_path = '' as
$$ select lider.idss_pv_pocetna(p_godina, p_mjesec); $$;

create or replace function public.idss_pv_izvjestaj(p_godina int, p_mjesec int)
returns jsonb language sql stable security definer set search_path = '' as
$$ select lider.idss_pv_izvjestaj(p_godina, p_mjesec); $$;

create or replace function public.idss_pv_registar(p_tabela text, p_godina int, p_mjesec int)
returns jsonb language sql stable security definer set search_path = '' as
$$ select lider.idss_pv_registar(p_tabela, p_godina, p_mjesec); $$;

create or replace function public.idss_pv_spremi_nacrt(p_godina int, p_mjesec int, p_sadrzaj jsonb, p_revizija int, p_zahtjev uuid)
returns jsonb language sql volatile security definer set search_path = '' as
$$ select lider.idss_pv_spremi_nacrt(p_godina, p_mjesec, p_sadrzaj, p_revizija, p_zahtjev); $$;

create or replace function public.idss_pv_podnesi(p_godina int, p_mjesec int, p_revizija int, p_zahtjev uuid)
returns jsonb language sql volatile security definer set search_path = '' as
$$ select lider.idss_pv_podnesi(p_godina, p_mjesec, p_revizija, p_zahtjev); $$;

create or replace function public.idss_pv_vrati(p_godina int, p_mjesec int, p_napomena text)
returns jsonb language sql volatile security definer set search_path = '' as
$$ select lider.idss_pv_vrati(p_godina, p_mjesec, p_napomena); $$;

create or replace function public.idss_pv_odobri(p_godina int, p_mjesec int, p_ocjena int)
returns jsonb language sql volatile security definer set search_path = '' as
$$ select lider.idss_pv_odobri(p_godina, p_mjesec, p_ocjena); $$;

create or replace function public.idss_pv_zakljucaj(p_godina int, p_mjesec int)
returns jsonb language sql volatile security definer set search_path = '' as
$$ select lider.idss_pv_zakljucaj(p_godina, p_mjesec); $$;

create or replace function public.idss_pv_registar_upis(p_tabela text, p_podatak jsonb)
returns jsonb language sql volatile security definer set search_path = '' as
$$ select lider.idss_pv_registar_upis(p_tabela, p_podatak); $$;

create or replace function public.idss_pv_registar_brisi(p_tabela text, p_id uuid, p_razlog text)
returns jsonb language sql volatile security definer set search_path = '' as
$$ select lider.idss_pv_registar_brisi(p_tabela, p_id, p_razlog); $$;

-- ---------- 1. Prava pristupa ----------
-- Šema lider: bez ikakvog pristupa za klijentske uloge (ni tabele ni funkcije).
revoke all on schema lider from public, anon, authenticated;
revoke all on all tables in schema lider from public, anon, authenticated;
revoke all on all sequences in schema lider from public, anon, authenticated;
revoke all on all functions in schema lider from public, anon, authenticated;
alter default privileges in schema lider revoke all on functions from public, anon, authenticated;
alter default privileges in schema lider revoke all on tables from public, anon, authenticated;
alter default privileges in schema lider revoke all on sequences from public, anon, authenticated;

-- Javne ulazne tačke: samo prijavljeni korisnici (funkcija sama odbija račun bez profila).
revoke all on function
  public.idss_pv_profil(),
  public.idss_pv_pocetna(int, int),
  public.idss_pv_izvjestaj(int, int),
  public.idss_pv_registar(text, int, int),
  public.idss_pv_spremi_nacrt(int, int, jsonb, int, uuid),
  public.idss_pv_podnesi(int, int, int, uuid),
  public.idss_pv_vrati(int, int, text),
  public.idss_pv_odobri(int, int, int),
  public.idss_pv_zakljucaj(int, int),
  public.idss_pv_registar_upis(text, jsonb),
  public.idss_pv_registar_brisi(text, uuid, text)
from public, anon;

grant execute on function
  public.idss_pv_profil(),
  public.idss_pv_pocetna(int, int),
  public.idss_pv_izvjestaj(int, int),
  public.idss_pv_registar(text, int, int),
  public.idss_pv_spremi_nacrt(int, int, jsonb, int, uuid),
  public.idss_pv_podnesi(int, int, int, uuid),
  public.idss_pv_vrati(int, int, text),
  public.idss_pv_odobri(int, int, int),
  public.idss_pv_zakljucaj(int, int),
  public.idss_pv_registar_upis(text, jsonb),
  public.idss_pv_registar_brisi(text, uuid, text)
to authenticated;
