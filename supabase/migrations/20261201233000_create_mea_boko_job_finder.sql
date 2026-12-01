-- MEA BOKO Job Finder: employer-submitted vacancies and authenticated applications.
create table if not exists public.job_listings (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 140),
  company_name text not null check (char_length(company_name) between 2 and 140),
  location text not null check (char_length(location) between 2 and 120),
  category text not null,
  job_type text not null check (job_type in ('Full-time','Part-time','Contract','Temporary','Internship')),
  workplace_type text not null default 'On-site' check (workplace_type in ('On-site','Hybrid','Remote')),
  description text not null check (char_length(description) between 30 and 5000),
  requirements text,
  salary_range text,
  application_deadline date,
  status text not null default 'pending' check (status in ('pending','published','rejected','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists job_listings_public_search_idx
  on public.job_listings (status, created_at desc);
create index if not exists job_listings_location_idx
  on public.job_listings (location);
alter table public.job_listings enable row level security;

drop policy if exists "Published jobs are visible to everyone" on public.job_listings;
create policy "Published jobs are visible to everyone"
  on public.job_listings for select using (status = 'published' or employer_id = auth.uid());

drop policy if exists "Employers can submit their own jobs for review" on public.job_listings;
create policy "Employers can submit their own jobs for review"
  on public.job_listings for insert to authenticated
  with check (employer_id = auth.uid() and status = 'pending');

drop policy if exists "Employers can edit their own pending jobs" on public.job_listings;
create policy "Employers can edit their own pending jobs"
  on public.job_listings for update to authenticated
  using (employer_id = auth.uid() and status = 'pending')
  with check (employer_id = auth.uid() and status = 'pending');

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.job_listings(id) on delete cascade,
  applicant_id uuid not null references auth.users(id) on delete cascade,
  applicant_name text not null check (char_length(applicant_name) between 2 and 120),
  contact_email text not null,
  contact_phone text,
  cover_note text,
  status text not null default 'submitted' check (status in ('submitted','reviewing','shortlisted','declined','withdrawn')),
  created_at timestamptz not null default now(),
  unique (job_id, applicant_id)
);

create index if not exists job_applications_applicant_idx
  on public.job_applications (applicant_id, created_at desc);
alter table public.job_applications enable row level security;

drop policy if exists "Applicants can submit applications to published jobs" on public.job_applications;
create policy "Applicants can submit applications to published jobs"
  on public.job_applications for insert to authenticated
  with check (
    applicant_id = auth.uid()
    and exists (
      select 1 from public.job_listings
      where id = job_id and status = 'published'
    )
  );

drop policy if exists "Applicants can view their own applications" on public.job_applications;
create policy "Applicants can view their own applications"
  on public.job_applications for select to authenticated
  using (applicant_id = auth.uid());

comment on table public.job_listings is 'MEA BOKO vacancies. New employer submissions remain pending until reviewed and published by an authorized administrator.';
comment on table public.job_applications is 'Private applications. Applicants can submit and view only their own application records.';
