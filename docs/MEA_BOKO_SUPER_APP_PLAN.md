# MEA BOKO Super App — Implementation Plan

## Product decision

Build one responsive MEA BOKO application with one account, one shared profile, one notification center, one inbox, and one unified administration area. The three customer-facing workspaces are:

1. **Marketplace** — preserve the existing Ethiopian coffee marketplace and extend it to agricultural products and general goods, including sell/rent/lease categories.
2. **Job Finder** — preserve the existing job listings and application workflow.
3. **MEAGRAM** — add a professional and community network with profiles, posts, comments, follows/connections, messaging, groups, and business pages.

## Existing systems to preserve

- GitHub repository: `meaboko92/COFDEE-MARKET-ETHIOPIA-`, default branch `main`.
- Active Supabase project: `mccgqmiatxzrcqczazpm`.
- Existing Supabase tables, authentication, storage, RLS policies, coffee catalogue, supplier workflows, orders, payments, notifications, and Job Finder tables.
- Make.com Central AI scenario `9039042` and Telegram Gateway scenario `9040002`, both currently active.
- Existing GitHub Pages deployment and Vite/React/Capacitor app setup.

Do not delete, rename, replace, or deactivate existing integrations as part of this work. Do not expose Supabase service-role/secret keys in browser code.

## Shared application foundation

- Shared Supabase Auth session and profile.
- Consistent responsive navigation across web and mobile.
- Unified notification and inbox entry points.
- Role-aware administration, with privileged roles checked using trusted server/database authorization rather than user-editable profile metadata.
- English, Afaan Oromo, and Amharic localization foundation.
- Accessibility, mobile-first layouts, clear loading/error/empty states.

## MEAGRAM release scope

- Member profile and profile visibility settings.
- Professional feed with posts and comments.
- Follow/connect workflow with privacy controls.
- Messaging restricted to approved/accepted connections by default.
- Block, report, mute, and moderation review flows.
- Community/group and business-page foundations.
- Safe defaults for younger users: private-by-default profile options, no unsolicited message requests, report/block controls, and moderation before public launch.

## Unified AI Admin Dashboard

Extend the existing executive dashboard and admin panel instead of creating a disconnected admin product. Add module-level operational summaries for Marketplace, Job Finder, and MEAGRAM; moderation/report queues; user and business verification queues; automation health; and audit history. AI may summarize and draft recommendations, but destructive or sensitive actions require an authorized administrator's explicit confirmation.

## Delivery sequence

1. **Foundation audit** — verify the existing React routes/components, Supabase schema/RLS, deployment workflow, and active Make scenarios.
2. **Unified app shell** — add the shared navigation and dashboard entry points without breaking the current coffee marketplace.
3. **MEAGRAM data model** — add versioned migrations for profiles, posts, comments, follows/connections, conversations/messages, blocks, and reports with reviewed RLS policies.
4. **MEAGRAM UI** — implement profile, feed, connections, messaging, communities, and moderation experiences.
5. **Unified admin** — extend existing executive/admin views with cross-module summaries and moderation queues.
6. **Central AI and Make** — connect approved events and admin summaries to the existing Central AI scenario while preserving the Telegram Gateway.
7. **Verification and release** — build/test, verify RLS using separate test accounts, check GitHub Actions, and stage the web/PWA/mobile releases.

## Current implementation checkpoint

The repository audit found that Marketplace, Job Finder, Executive Dashboard, and Admin Panel components already exist. Supabase already contains `job_listings`, `job_applications`, `marketplace_listings`, and `marketplace_inquiries`, with RLS enabled on the inspected public tables. The next feature gap is MEAGRAM and a shared navigation shell.

This plan is documentation only. No production database schema, active Make scenario, or default-branch deployment has been changed by this checkpoint.
