-- Public, minimal MEA BOKO business directory.
-- The view exposes only business identity and public location fields for verified records.
-- It deliberately omits registration numbers, email addresses and phone numbers.

create or replace view public.coffee_trade_directory_public
with (security_barrier = true)
as
select
  b.id,
  case
    when b.business_type in ('importer','exporter','supplier','marketer','broker','roaster','logistics') then b.business_type
    else 'other'
  end as category,
  b.business_name as name,
  b.country,
  b.region,
  b.city,
  'verified_business'::text as record_source
from public.businesses b
where b.verification_status = 'verified';

grant select on public.coffee_trade_directory_public to anon, authenticated;
