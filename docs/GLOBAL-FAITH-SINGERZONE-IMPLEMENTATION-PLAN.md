# MEA BOKO Global Faith & SingerZone — Implementation Plan

## Status
Architecture approved. This document is the implementation baseline for an additive feature branch. No production database changes are included.

## Infrastructure audit (2026-12-08)
- Existing repository: `meaboko92/COFDEE-MARKET-ETHIOPIA-`
- Default branch: `main`
- Feature branch: `feature/global-faith-singerzone`
- Existing app: React 18 + Vite, Supabase JS, PWA support, Capacitor 7.
- Existing mobile package ID: `com.meaboko.coffee`; preserve until a separate branding/release decision.
- Active Supabase project: `mccgqmiatxzrcqczazpm` (MEA BOKO COFFEE, eu-west-1).
- Second project: `synbnzfaddfrtrjibbkd` is INACTIVE; do not target it without investigation.
- Active project has 44 public tables, all listed tables with RLS enabled, 36 recorded migrations, and existing AI, Telegram, Telebirr and payments Edge Functions.
- Existing product modules include coffee, mining, jobs, general marketplace, global trade and service finder. Do not replace these.
- Supabase issues include leaked-password protection disabled, RLS init-plan performance advisories, and multiple permissive policy advisories. Review separately; do not rewrite unrelated policies as part of this feature.

## Product scope
Build two coordinated product areas:
1. Global Faith: independent community spaces for Christian, Islamic, Buddhist, Hindu, Jewish, Sikh, Jain, Baháʼí, Shinto, Taoist, Indigenous/traditional, and other religious or philosophical communities.
2. SingerZone: artist and musician profiles, lawful music publishing, studios, events, collaboration and booking inquiries.

Supporting modules:
- Meditation Studio (educational and wellness-oriented)
- Faith Academy and Interfaith Library
- Religious and cultural events
- Community charity (voluntary, transparent)
- Global Peace & Dialogue Center
- ChoirZone and Spiritual Music Market

## Application entry points
Proposed independent Vite entry pages:
- `faith.html` — Global Faith home
- `worship.html` — worship and community directory
- `islamic.html`, `buddhist.html`, `hindu.html` — community landing pages
- `meditation.html` — Meditation Studio
- `interfaith.html` — peace and dialogue
- `singerzone.html` — artists and music

These pages should use shared design components and existing authentication, but have independent route/module boundaries. Keep existing marketplace entry points unchanged.

## Data architecture (proposed; not yet applied)
Prefer an isolated Postgres schema such as `faith` rather than adding faith-specific tables to the existing marketplace's `public` schema. Confirm Supabase Data API exposure configuration before exposing any schema to browser clients.

Proposed entity groups:
- Community directory: `communities`, `organizations`, `organization_memberships`, `community_admins`
- Programs: `services`, `learning_programs`, `courses`, `lessons`, `events`
- Library: `resources`, `media_assets`, `translations`
- Meditation: `meditation_sessions`, `session_schedules`, `user_preferences`
- SingerZone: `artists`, `artist_portfolios`, `music_releases`, `studios`, `booking_requests`, `performances`
- Governance: `moderation_reports`, `consent_records`, `audit_events`

Do not create a public user-level religious-affiliation field. Religious affiliation is sensitive: make it optional, private by default, purpose-limited, and never use it for advertising or profiling. Public discovery should focus on organizations, events and resources, not personal belief profiles.

## Security and governance requirements
- Enable RLS on every exposed table.
- Organization owners/admins can manage only their own organization records.
- Members can access only their own private membership and preference records.
- Public access is limited to explicitly published organization profiles, events and learning resources.
- Use trusted server-side role assignment; never trust user-editable metadata for authorization.
- Separate donation records from commercial booking commissions and keep transparent receipts/audit trails.
- Require content rights/permissions for music and media uploads.
- Provide reporting, moderation, blocking and appeals.
- Minimize personal data, especially for minors; no public member directory by default.
- No forced religious participation, conversion, or disclosure of belief.
- Meditation content is educational/wellness content and not a substitute for healthcare.

## Migration and delivery sequence
1. Keep this feature branch separate from `main`.
2. Implement independent web entry points and shared UI components without changing existing app pages.
3. Review current Auth, storage buckets, database roles and Data API settings.
4. Prepare additive SQL migrations in a reviewable migration file; do not run against production until reviewed.
5. Test RLS with anonymous, signed-in member, organization admin and platform admin roles.
6. Test media upload limits, access control, reporting and privacy behavior.
7. Verify the existing coffee, mining, jobs, trade, service-finder, payments and Telegram flows remain unchanged.
8. Build and test web/PWA, then package Android with Capacitor.
9. Merge only after review and successful tests.

## Non-goals
- No reset, deletion, rename or replacement of existing Supabase projects.
- No modification of existing production tables or policies as part of initial scaffolding.
- No change to existing Make.com scenarios, Edge Functions, payment settings or Telegram bots without a separate reviewed task.
- No public launch claim until deployments and end-to-end tests actually pass.
