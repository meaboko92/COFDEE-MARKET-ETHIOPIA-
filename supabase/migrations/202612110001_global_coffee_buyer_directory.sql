-- Global coffee buyer/importer directory.
-- Source-listed companies are not marked as currently verified; admin review is required.
create table if not exists public.coffee_buyer_countries (
  iso2 text primary key check (char_length(iso2)=2),
  country_name text not null unique,
  market_region text,
  market_priority text not null default 'watchlist' check (market_priority in ('priority','growth','watchlist')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.coffee_buyer_directory (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  country_code text not null references public.coffee_buyer_countries(iso2),
  city text,
  buyer_type text not null default 'importer',
  product_focus text[] not null default array['green coffee']::text[],
  website text,
  public_email text,
  source_name text not null,
  source_url text not null,
  source_year integer,
  verification_status text not null default 'needs_review' check (verification_status in ('needs_review','contact_checked','verified','inactive')),
  notes text,
  is_public boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(company_name,country_code)
);
alter table public.coffee_buyer_countries enable row level security;
alter table public.coffee_buyer_directory enable row level security;
drop policy if exists "Public can read active coffee buyer countries" on public.coffee_buyer_countries;
create policy "Public can read active coffee buyer countries" on public.coffee_buyer_countries for select using (is_active = true);
drop policy if exists "Admins manage coffee buyer countries" on public.coffee_buyer_countries;
create policy "Admins manage coffee buyer countries" on public.coffee_buyer_countries for all to authenticated using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "Public can read public coffee buyer directory" on public.coffee_buyer_directory;
create policy "Public can read public coffee buyer directory" on public.coffee_buyer_directory for select using (is_public = true);
drop policy if exists "Admins manage coffee buyer directory" on public.coffee_buyer_directory;
create policy "Admins manage coffee buyer directory" on public.coffee_buyer_directory for all to authenticated using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
-- Initial country market coverage and public-source company sample records are loaded separately by migration.
