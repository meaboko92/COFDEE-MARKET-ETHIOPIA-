-- MEA BOKO MINING marketplace tables.
-- This migration is intentionally idempotent because the schema was initially
-- applied through the connected Supabase project before it was added to Git.
create table if not exists public.mining_listings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete restrict,
  owner_id uuid not null references auth.users(id) on delete restrict,
  commodity_group text not null check (commodity_group in ('gemstone','industrial_mineral','mining_service','equipment')),
  mineral_name text not null check (char_length(mineral_name) between 2 and 120),
  title text not null check (char_length(title) between 5 and 160),
  description text not null check (char_length(description) between 20 and 5000),
  country text not null default 'Ethiopia',
  region text,
  locality text,
  quantity numeric(18,3) check (quantity is null or quantity > 0),
  unit text check (unit is null or unit in ('kg','tonne','carat','piece','service')),
  indicative_price numeric(18,2) check (indicative_price is null or indicative_price >= 0),
  currency text not null default 'ETB' check (currency in ('ETB','USD')),
  market_scope text not null default 'domestic' check (market_scope in ('domestic','export','both')),
  quality_details text,
  origin_declaration text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','paused','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mining_listings_public_search_idx on public.mining_listings (commodity_group,mineral_name,country,region) where status='approved';
create index if not exists mining_listings_owner_idx on public.mining_listings (owner_id,created_at desc);
create index if not exists mining_listings_business_idx on public.mining_listings (business_id);
alter table public.mining_listings enable row level security;
drop policy if exists "Mining listings visible to public owners and admins" on public.mining_listings;
create policy "Mining listings visible to public owners and admins" on public.mining_listings for select to anon,authenticated using (status='approved' or owner_id=(select auth.uid()) or (select private.mea_boko_is_admin()));
drop policy if exists "Verified businesses submit pending mining listings" on public.mining_listings;
create policy "Verified businesses submit pending mining listings" on public.mining_listings for insert to authenticated with check (
 owner_id=(select auth.uid()) and status='pending' and exists (
  select 1 from public.businesses b where b.id=business_id and b.owner_id=(select auth.uid()) and b.verification_status='verified'
 )
);
drop policy if exists "Mining listing owners edit pending listings and admins review" on public.mining_listings;
create policy "Mining listing owners edit pending listings and admins review" on public.mining_listings for update to authenticated
using ((owner_id=(select auth.uid()) and status='pending') or (select private.mea_boko_is_admin()))
with check ((owner_id=(select auth.uid()) and status='pending') or (select private.mea_boko_is_admin()));
drop policy if exists "Mining listings deleted by admins" on public.mining_listings;
create policy "Mining listings deleted by admins" on public.mining_listings for delete to authenticated using ((select private.mea_boko_is_admin()));

create table if not exists public.mining_inquiries (
 id uuid primary key default gen_random_uuid(),
 listing_id uuid not null references public.mining_listings(id) on delete restrict,
 sender_id uuid references auth.users(id) on delete set null,
 contact_name text not null check (char_length(contact_name) between 2 and 120),
 contact_email text not null check (char_length(contact_email) between 5 and 254),
 contact_phone text,
 message text not null check (char_length(message) between 5 and 3000),
 status text not null default 'new' check (status in ('new','in_progress','responded','closed')),
 created_at timestamptz not null default now()
);
create index if not exists mining_inquiries_listing_idx on public.mining_inquiries (listing_id,created_at desc);
create index if not exists mining_inquiries_sender_idx on public.mining_inquiries (sender_id,created_at desc);
alter table public.mining_inquiries enable row level security;
drop policy if exists "Visitors inquire about approved mining listings" on public.mining_inquiries;
create policy "Visitors inquire about approved mining listings" on public.mining_inquiries for insert to anon,authenticated with check (
 (sender_id is null or sender_id=(select auth.uid())) and exists (
  select 1 from public.mining_listings l where l.id=listing_id and l.status='approved'
 )
);
drop policy if exists "Mining inquiry sender owners and admins can read" on public.mining_inquiries;
create policy "Mining inquiry sender owners and admins can read" on public.mining_inquiries for select to authenticated using (
 sender_id=(select auth.uid()) or exists (
  select 1 from public.mining_listings l where l.id=listing_id and l.owner_id=(select auth.uid())
 ) or (select private.mea_boko_is_admin())
);
drop policy if exists "Mining inquiry updates are admin only" on public.mining_inquiries;
create policy "Mining inquiry updates are admin only" on public.mining_inquiries for update to authenticated using ((select private.mea_boko_is_admin())) with check ((select private.mea_boko_is_admin()));
drop policy if exists "Mining inquiry deletion is admin only" on public.mining_inquiries;
create policy "Mining inquiry deletion is admin only" on public.mining_inquiries for delete to authenticated using ((select private.mea_boko_is_admin()));
comment on table public.mining_listings is 'MEA BOKO MINING listings. New listings remain pending until administrator approval.';
comment on table public.mining_inquiries is 'Private buyer inquiries for approved MEA BOKO MINING listings.';
