-- Additive schema: does not alter existing COFDEE tables.
create table if not exists public.sell_rent_listings(id uuid primary key default gen_random_uuid(),seller_id uuid not null references auth.users(id) on delete cascade,listing_type text not null check(listing_type in ('sale','rent')),category text not null,title text not null check(char_length(title) between 3 and 120),description text not null check(char_length(description) between 10 and 2500),location text not null check(char_length(location) between 2 and 120),price numeric(14,2) check(price is null or price>=0),currency text not null default 'ETB' check(currency in ('ETB','USD')),price_period text check(price_period is null or price_period in ('day','week','month')),status text not null default 'pending' check(status in ('pending','approved','rejected','closed')),created_at timestamptz not null default now());
create index if not exists sell_rent_public_idx on public.sell_rent_listings(status,listing_type,created_at desc);
alter table public.sell_rent_listings enable row level security;
drop policy if exists "Public read approved sell rent" on public.sell_rent_listings;
create policy "Public read approved sell rent" on public.sell_rent_listings for select to anon,authenticated using(status='approved' or seller_id=auth.uid());
drop policy if exists "Users submit own sell rent" on public.sell_rent_listings;
create policy "Users submit own sell rent" on public.sell_rent_listings for insert to authenticated with check(seller_id=auth.uid() and status='pending');
drop policy if exists "Sellers update own pending sell rent" on public.sell_rent_listings;
create policy "Sellers update own pending sell rent" on public.sell_rent_listings for update to authenticated using(seller_id=auth.uid() and status in ('pending','rejected')) with check(seller_id=auth.uid() and status in ('pending','rejected'));
create table if not exists public.sell_rent_inquiries(id uuid primary key default gen_random_uuid(),listing_id uuid not null references public.sell_rent_listings(id) on delete cascade,name text not null check(char_length(name) between 2 and 120),email text not null check(char_length(email) between 5 and 254),phone text,message text not null check(char_length(message) between 5 and 2000),status text not null default 'new' check(status in ('new','reviewed','closed')),created_at timestamptz not null default now());
create index if not exists sell_rent_inquiries_listing_idx on public.sell_rent_inquiries(listing_id,created_at desc);
alter table public.sell_rent_inquiries enable row level security;
drop policy if exists "Public submit sell rent inquiry" on public.sell_rent_inquiries;
create policy "Public submit sell rent inquiry" on public.sell_rent_inquiries for insert to anon,authenticated with check(exists(select 1 from public.sell_rent_listings l where l.id=listing_id and l.status='approved'));
-- No public SELECT policy for inquiry contact details.
