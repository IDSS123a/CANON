-- =====================================================================
-- IDSS Pedagoško vodstvo — 003 SIGURNOST
-- Klijent NEMA direktan pristup tabelama: sve ide kroz idss_pv_* funkcije.
-- =====================================================================

revoke all on schema lider from public;
revoke all on schema lider from anon;
revoke all on schema lider from authenticated;

revoke all on all tables in schema lider from anon, authenticated;
revoke all on all sequences in schema lider from anon, authenticated;
revoke all on all functions in schema lider from anon, authenticated;

-- RLS kao dodatna linija odbrane (pristup ionako ide kroz SECURITY DEFINER funkcije)
alter table lider.profili          enable row level security;
alter table lider.postavke         enable row level security;
alter table lider.neradni_dani     enable row level security;
alter table lider.izvjestaji       enable row level security;
alter table lider.izvjestaj_snimci enable row level security;
alter table lider.kpi_definicije   enable row level security;
alter table lider.kpi_rezultati    enable row level security;
alter table lider.aktivnosti       enable row level security;
alter table lider.mentorske_sesije enable row level security;
alter table lider.radionice        enable row level security;
alter table lider.potencijali      enable row level security;
alter table lider.tranzicije       enable row level security;
alter table lider.tranzicije_koraci enable row level security;
alter table lider.preporuke        enable row level security;
alter table lider.rizici           enable row level security;
alter table lider.pregledi         enable row level security;
alter table lider.revizorski_trag  enable row level security;

-- Izvršavanje samo za prijavljene korisnike s profilom (funkcija sama odbija bez profila)
grant usage on schema lider to authenticated;
grant execute on function
  lider.idss_pv_profil(), lider.idss_pv_pocetna(int,int), lider.idss_pv_izvjestaj(int,int),
  lider.idss_pv_spremi_nacrt(int,int,jsonb,int,uuid), lider.idss_pv_podnesi(int,int,int,uuid),
  lider.idss_pv_vrati(int,int,text), lider.idss_pv_odobri(int,int,int), lider.idss_pv_zakljucaj(int,int),
  lider.idss_pv_registar(text,int,int), lider.idss_pv_registar_upis(text,jsonb),
  lider.idss_pv_registar_brisi(text,uuid,text), lider.idss_pv_obracun(int,int)
to authenticated;

revoke execute on function lider.idss_pv_dodaj_profil(text,text,text,date) from public, anon, authenticated;
