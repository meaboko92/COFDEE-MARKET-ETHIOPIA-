# MEA BOKO MINING — Architecture & Integration Plan

## Product position
Fourth mini-app inside MEA BOKO B2B. Covers both gemstones and industrial minerals, plus associated mining services and equipment. It is a separate marketplace domain, not a replacement for the coffee marketplace, Sell & Rent, or MEA PAY.

## Shared platform services
- Existing Supabase project: `mccgqmiatxzrcqczazpm` (active project verified during implementation).
- Existing authentication and `profiles` identity.
- Existing `businesses` and `business_documents` business verification model.
- Existing private document buckets: `supplier-verification` and `trade-documents`; reuse only after confirming the relevant storage policies and accepted document types.
- Existing private admin authorization helper: `private.mea_boko_is_admin()`.
- Existing Central AI Edge Function: `mea-boko-ai`; add mining intent/category routing in a later tested change.
- Existing Telegram and Make workflows remain untouched. Mining inquiries can be routed to the existing Central AI workflow after a dedicated webhook mapping is reviewed.
- MEA PAY remains a separate checkout/payment service. Do not collect card numbers, bank credentials, PINs or OTPs in Mining.

## Domain model (planned database migration)
### `mining_listings`
- Business-owned listing linked to `businesses` and `auth.users`.
- Fields: commodity group (gemstone / industrial mineral / service / equipment), mineral name, title, description, country/region/locality, quantity and unit (kg / tonne / carat / piece), indicative price/currency, market scope, quality/grade notes, origin declaration and status.
- New submissions default to `pending`; only administrators may approve or reject. Public visitors can read approved listings only. Owners can read their own records.
- Listing status never means a legal export permit or proof of ownership.

### `mining_inquiries`
- Buyer contact and message linked to a listing.
- Visitors can submit inquiries only against approved listings.
- Sender, listing owner and authorized administrators can read the inquiry; admin-only status updates.

## Compliance workflow
1. Business registration and verification through existing `businesses`.
2. Mining/trading/processing licence and supporting documents submitted through the existing private business-document process; use document types such as `mining_licence`, `mineral_trading_licence`, `origin_evidence`, `lab_assay`, `export_permit`.
3. Review by authorized staff. Do not accept a user-set boolean as proof of verification.
4. Listing submission starts pending; admin checks business status, licence scope, origin evidence, commodity description and any applicable independent assay/certificates.
5. Only approved listings appear publicly. Export eligibility must be independently confirmed against current Ethiopian law and competent authorities before any transaction is represented as export-ready.

## Security boundaries
- RLS on every new table.
- No service-role key in browser code.
- No public access to business documents or private inquiry records.
- Owner identity comes from `auth.uid()`; users cannot self-approve listings or documents.
- Use signed URLs / authenticated downloads for private documents.
- Validate file types, sizes and storage object ownership on upload.
- Audit administrator decisions and avoid storing sensitive identity/payment credentials in listing text.

## Integration sequence
1. Add Mining entry point and preview page to B2B portal.
2. Apply additive database migration for listings and inquiries.
3. Verify RLS using anonymous, buyer, business-owner and administrator test accounts.
4. Add private document upload/review using existing document tables and storage buckets.
5. Connect Central AI and Make/Telegram inquiry routing.
6. Add real listing forms, admin review screens and multilingual content.
7. Only then announce live listings and trading workflows.

## Current implementation status
- Mining preview page and fourth portal card: added on feature branch.
- Existing production tables and workflows: preserved.
- Live listings and document upload: not yet enabled pending database migration and policy testing.
- Payments: remain governed by the separate MEA PAY integration.
