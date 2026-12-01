-- MEA BOKO customer/business document verification
-- Private storage; users see only their own records; administrators review documents.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_meaboko_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $
  select auth.uid() is not null and exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$;

revoke all on function private.is_meaboko_admin() from public;
grant execute on function private.is_meaboko_admin() to authenticated;

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  business_name text not null check (char_length(business_name) between 1 and 120),
  business_type text not null default 'other',
  country text not null default 'Ethiopia',
  phone text,
  email text,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','under_review','verified','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, owner_id)
);

create index if not exists businesses_owner_created_idx
  on public.businesses(owner_id, created_at desc);

create table if not exists public.business_documents (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  document_type text not null check (document_type in ('fayda_national_id','passport','business_license','tax_id')),
  file_name text not null,
  storage_path text not null unique,
  verification_status text not null default 'pending'
    check (verification_status in ('pending','under_review','verified','rejected')),
  review_note text,
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  uploaded_at timestamptz not null default now(),
  constraint business_documents_owner_matches_business
    foreign key (business_id, owner_id)
    references public.businesses(id, owner_id) on delete cascade
);

create index if not exists business_documents_business_uploaded_idx
  on public.business_documents(business_id, uploaded_at desc);
create index if not exists business_documents_owner_uploaded_idx
  on public.business_documents(owner_id, uploaded_at desc);

alter table public.businesses enable row level security;
alter table public.business_documents enable row level security;

drop policy if exists "businesses_select_owner_or_admin" on public.businesses;
create policy "businesses_select_owner_or_admin"
  on public.businesses for select to authenticated
  using (owner_id = auth.uid() or private.is_meaboko_admin());

drop policy if exists "businesses_insert_owner" on public.businesses;
create policy "businesses_insert_owner"
  on public.businesses for insert to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "businesses_admin_update" on public.businesses;
create policy "businesses_admin_update"
  on public.businesses for update to authenticated
  using (private.is_meaboko_admin())
  with check (private.is_meaboko_admin());

drop policy if exists "businesses_admin_delete" on public.businesses;
create policy "businesses_admin_delete"
  on public.businesses for delete to authenticated
  using (private.is_meaboko_admin());

drop policy if exists "business_documents_select_owner_or_admin" on public.business_documents;
create policy "business_documents_select_owner_or_admin"
  on public.business_documents for select to authenticated
  using (owner_id = auth.uid() or private.is_meaboko_admin());

drop policy if exists "business_documents_insert_owner" on public.business_documents;
create policy "business_documents_insert_owner"
  on public.business_documents for insert to authenticated
  with check (
    owner_id = auth.uid()
    and exists (
      select 1 from public.businesses b
      where b.id = business_id and b.owner_id = auth.uid()
    )
    and split_part(storage_path, '/', 1) = auth.uid()::text
  );

drop policy if exists "business_documents_admin_update" on public.business_documents;
create policy "business_documents_admin_update"
  on public.business_documents for update to authenticated
  using (private.is_meaboko_admin())
  with check (private.is_meaboko_admin());

drop policy if exists "business_documents_admin_delete" on public.business_documents;
create policy "business_documents_admin_delete"
  on public.business_documents for delete to authenticated
  using (private.is_meaboko_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('supplier-verification', 'supplier-verification', false, 10485760,
        array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "supplier_verification_upload_own_folder" on storage.objects;
create policy "supplier_verification_upload_own_folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'supplier-verification'
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists "supplier_verification_read_owner_or_admin" on storage.objects;
create policy "supplier_verification_read_owner_or_admin"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'supplier-verification'
    and (
      split_part(name, '/', 1) = auth.uid()::text
      or private.is_meaboko_admin()
    )
  );

drop policy if exists "supplier_verification_delete_owner_or_admin" on storage.objects;
create policy "supplier_verification_delete_owner_or_admin"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'supplier-verification'
    and (
      split_part(name, '/', 1) = auth.uid()::text
      or private.is_meaboko_admin()
    )
  );
