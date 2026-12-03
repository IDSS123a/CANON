-- =====================================================================
-- IDSS Pedagoško vodstvo — 004 javni RPC ulazi (obrazac Psiholog)
--
-- PostgREST pretražuje samo izložene šeme; Psiholog rješava ovo tako što
-- drži RPC ulazne tačke u `public` (npr. public.idss_psih_profil), dok su
-- tablice i interna logika zaključani u privatnoj šemi (psih / ovdje lider).
-- Ove delegacijske funkcije uspostavljaju isti obrazac i uklanjaju bilo
-- kakvu ovisnost o "Exposed schemas" podešavanju.
--
-- * `security invoker` (podrazumijevano): pozivalac mora imati EXECUTE na
--   unutrašnjoj lider.* funkciji (dijeljeno u 003_sigurnost.sql) i JWT
--   (auth.uid()) ostaje identitet pozivaoca — unutrašnje funkcije same
--   provjeravaju ulogu.
-- * anon nema EXECUTE (revoked ispod i u 003) → prijava je obavezna.
-- * idss_pv_dodaj_profil SE NAMJERNO NE OBAVJA: to je setup funkcija sa
--   provjerom current_user; izvršava se isključivo iz SQL Editora.
-- =====================================================================

-- ---------- Čitanje (stable) ----------
create or replace function public.idss_pv_profil()
returns jsonb language sql stable set search_path = '' as
$$ select lider.idss_pv_profil(); $$;

create or replace function public.idss_pv_pocetna(p_godina int, p_mjesec int)
returns jsonb language sql stable set search_path = '' as
$$ select lider.idss_pv_pocetna(p_godina, p_mjesec); $$;

create or replace function public.idss_pv_izvjestaj(p_godina int, p_mjesec int)
returns jsonb language sql stable set search_path = '' as
$$ select lider.idss_pv_izvjestaj(p_godina, p_mjesec); $$;

create or replace function public.idss_pv_registar(p_tabela text, p_godina int, p_mjesec int)
returns jsonb language sql stable set search_path = '' as
$$ select lider.idss_pv_registar(p_tabela, p_godina, p_mjesec); $$;

-- ---------- Pisanje (volatile) ----------
create or replace function public.idss_pv_spremi_nacrt(p_godina int, p_mjesec int, p_sadrzaj jsonb, p_revizija int, p_zahtjev uuid)
returns jsonb language sql volatile set search_path = '' as
$$ select lider.idss_pv_spremi_nacrt(p_godina, p_mjesec, p_sadrzaj, p_revizija, p_zahtjev); $$;

create or replace function public.idss_pv_podnesi(p_godina int, p_mjesec int, p_revizija int, p_zahtjev uuid)
returns jsonb language sql volatile set search_path = '' as
$$ select lider.idss_pv_podnesi(p_godina, p_mjesec, p_revizija, p_zahtjev); $$;

create or replace function public.idss_pv_vrati(p_godina int, p_mjesec int, p_napomena text)
returns jsonb language sql volatile set search_path = '' as
$$ select lider.idss_pv_vrati(p_godina, p_mjesec, p_napomena); $$;

create or replace function public.idss_pv_odobri(p_godina int, p_mjesec int, p_ocjena int)
returns jsonb language sql volatile set search_path = '' as
$$ select lider.idss_pv_odobri(p_godina, p_mjesec, p_ocjena); $$;

create or replace function public.idss_pv_zakljucaj(p_godina int, p_mjesec int)
returns jsonb language sql volatile set search_path = '' as
$$ select lider.idss_pv_zakljucaj(p_godina, p_mjesec); $$;

create or replace function public.idss_pv_registar_upis(p_tabela text, p_podatak jsonb)
returns jsonb language sql volatile set search_path = '' as
$$ select lider.idss_pv_registar_upis(p_tabela, p_podatak); $$;

create or replace function public.idss_pv_registar_brisi(p_tabela text, p_id uuid, p_razlog text)
returns jsonb language sql volatile set search_path = '' as
$$ select lider.idss_pv_registar_brisi(p_tabela, p_id, p_razlog); $$;

-- ---------- Prava pristupa: samo prijavljeni korisnici ----------
revoke execute on function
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
