# Commercial migration inventory — 2026-12-10

Owner: Tahsin “Taz” Reza. LUNA-STACK-001. Isolated branch codex/commercial-migration-inventory-2026-12-10, based on main 6c5a88db58c2d47ff9a8aa832a4cb319c49696fe.

## Scope and evidence

This records source plus connected read-only Vercel observations. It does not claim every source feature is deployed, used, billed, or has customers. The base source had 150 page files, 299 API/route handler files and nine cron entries. The current working tree has 150 pages, 300 handlers and ten cron entries after a local scan-maintenance split. These are file counts, not unique URLs or active endpoint counts. Provisional route ownership is recorded in `docs/commercial-service-routes-2026-12-10.json`: 260 commercial candidates, 14 personal candidates and 176 shared/unknown entries for manual review. The added schedule is not deployed; deployed schedule state remains unverified.

- Vercel project sunset-pulse (prj_EkrxJi7uHCqq1HztPygeYTj57gYs) has a latest production-target deployment READY from main at the inventory base SHA. SSO is enabled except for custom domains. Project response also reports live=false; that is not proof routes are offline or that plan is Hobby.
- Attached domains: sunsetpulse.app, www.sunsetpulse.app, *.sunsetpulse.app, sunset-pulse.vercel.app. Apex redirects to www with HTTP 307. Project metadata also lists sunset-pulse-tahsrzs-projects.vercel.app and sunset-pulse-git-main-tahsrzs-projects.vercel.app. Ten recent deployments included READY production and previews from codex branches; sample only. Attachment and READY do not prove path health.
- Routes, env names, providers, webhooks and cron below are source findings unless marked account-verified. Deployed cron activation, credentials, traffic, customer/tenant state, sends, subscriptions, orders and retention remain unverified.
- Vercel billing-charges read for 2026-11-01 through 2026-12-10 returned API 404 “Plan not found.” This proves neither free/paid status nor $0. No invoice/renewal amount verified. Private template: C:\Users\Taz\.codex\worktrees\commercial-migration\private\provider-cost-register-2026-12-10.md.
- Source reviewed on fresh isolated current main; dirty root was not reset, cleaned, stashed or copied.

Classifications reflect purpose inferred from code and owner decisions, not live use. Unknown obligations block shutdown only for that capability. Preserve commercial source and git history.

## Route families and migration decisions

| Family / source paths | Class / evidence | Destination, dependencies and retention | Acceptance evidence | Blocker / order |
| --- | --- | --- | --- | --- |
| Public real-estate marketing, seller offer, neighborhood/market guides: /, /seller-plan*, /neighborhoods*, /keller-westlake/*, /contact, /lead-gen*, /buyer-plan*, /how-it-works, /business, /investors; APIs /api/lead-magnets, /api/sites/leads, /api/seller-offer-events, /api/contact, /api/leads* | Commercial; source-only | Taz-approved Lofty page/capture if entitled, else independent business site on commercial host. Preserve consent/source receipts and response history. | Signed-out mobile/desktop; correct owner/source; requested-contact separate from marketing consent; retries and disclosures pass. | Lofty entitlement, L3 referral route, destination and retention pending. Cutover 1 after pilot. |
| Listing/property/IDX/valuation/saved search/tours: /properties*, /listings*, /idx, /valuation, /value-guess, /property-shortlist, /tour-studio; /api/properties*, /api/listings*, /api/idx*, /api/valuation, /api/bookmarks, /api/tours, /api/kepler*, /api/location-guess* | Commercial; source plus deployment exists | Approved Lofty/IDX provider; retire duplicate only after MLS and saved-property dependencies addressed. Preserve licensed media/data per terms. | Feed authorization/attribution, public links and saved items verified; broker/MLS approval. | MLS entitlement/feed ownership unverified. Cutover 1. |
| Realtor workspace, leads, seller/buyer cases, planner, scheduling, sprint and money tracking: /today, /seller-inbox, /seller-cases*, /seller-business, /planner, /schedule, /sprints, /goals, /dashboard, /buyer-inbox, /consultations; /api/realtor*, /api/scheduling*, /api/scheduler, /api/sprints, /api/bookings, /api/seller-consultations*, /api/buyer-requests*, /api/notifications* | Commercial, even for one agent; source-only | Lofty owns personal CRM/native follow-up when entitled; reZEN owns brokerage transactions/review records. Retire custom equivalent after task, appointment, consent, export and transaction coverage. | Controlled lead reaches correct owner; no team data; pause/opt-out/booking proved; reZEN boundary intact. | Lofty access/export/inherited plans and L3 routing pending. Cutover 2. |
| Contracts, representation, disclosure, signing and client portal: /contracts*, /sign/*, /seller-portal, /property-profile/*; /api/contracts*, /api/signing*, /api/seller-portal, /api/realtor/seller-service* | Commercial; high-retention | reZEN/broker-approved document store. Preserve signed versions, access/audit history, token expiry and required records. | Broker confirms authority; packets and links reconciled; revoked links inaccessible. | Actual packets/users/retention unknown. Cutover 2; reconcile first. |
| Tenant sites, onboarding, CMS/Vibe, domains and subscriptions: /sites/[site]/**, /onboarding/site*, /vibes*, /admin/cms*, /admin/site-reviews, /admin/launch-kit; /api/cms*, /api/internal/cms*, /api/vibes*, /api/onboarding*, /api/tenancy/*, /api/billing/site-portal | Commercial / unknown tenant obligations; wildcard host attached | Migrate each live site to approved commercial host/CMS or explicit retirement. Preserve source/revisions/assets, domain map, consent, tenant records and subscription evidence. | Tenant roster matches domains/data/billing/support; accepted destination; restore/redirects pass; no cross-tenant access. | Tenants, ownership, invoices and promises unknown. Cutover 3; hard stop for wildcard/domain change. |
| Admin lead/research/marketing/hot-list/CMA/profit/outcome/billing: /admin/agent-leads, /admin/lead-engine, /admin/research-desk, /admin/hot-list, /admin/marketing, /admin/profit, /admin/intelligence; /api/admin/agent-leads*, /api/admin/leads*, /api/admin/profit*, /api/admin/marketing, /api/admin/harvest, /api/admin/acquire, /api/admin/archive, /api/market-anomaly, /api/search/alerts | Commercial; source-only | Lofty/reZEN/approved business ops or explicit retirement after checking users, data, duties. Preserve cost/approval/audit and lead consent. | Owners/data reconciled; no pending messages/CMA duties; broker review/export accepted. | Live use/records unknown. Cutover 2–4 by family. |
| Jamie/AI/agent/commands/chat/email/SMS/voice: /agent, /command-center, /jamie*, /sunset-chat, /messages; /api/chat, /api/jamie*, /api/tensorzero*, /api/agents*, /api/commands*, /api/communications/email, /api/voice/inbound, /api/sms*, /api/telegram/webhook | Shared/commercial/unknown | Prefer ChatGPT/Lofty/Leo supported workflows, one outbound owner per cohort. Keep useful prompts locally; preserve consent, suppression, replies and audit evidence. | Cohorts/providers mapped, queues drained, opt-outs reconciled; no auto sends. | Active credentials, conversations and billing unknown. Cutover 2–4. |
| Property scans/spatial/listing research: /scan-studio, /spatial-lab*, /admin/property-scans*, /api/property-scans*, /api/admin/property-scans* | Commercial if client/listing related; else unknown | Retain commercially only for authorized client workflow; otherwise archive/retire. Preserve consent, source media, access, deletion date and results. Route presence does not prove processor exists. | Uploads/consent/retention/signed links inventoried; restore or transfer proved. | Users/objects/duties unknown. Cutover 3. |
| Grill ordering, menu, KDS, order tracking, inventory and POS/voice: /grill*, /cart; /api/menu, /api/orders*, /api/checkout/grill, /api/inventory*, /api/grill/relay*, /api/verifone* | Commercial food service; owner/obligations unknown | Commercial food-service host/provider or owner-approved retirement. Preserve live orders, payment reconciliation, receipts/tax records, POS events and commitments. | Operator reconciles orders/charges/callbacks; public menu/status and rollback tested. | Operator authority, orders/payments/devices/users unverified. Cutover 3; don't switch off based on source alone. |
| IABS, consumer notices, legal documents and signature/email links: /iabs, /compliance/tahsin-reza-real-broker-iabs.pdf, contracts/sign pages | Commercial legal/consumer protection | Stable business-controlled public destination; approved current copy. Preserve old links until replacement verified. | Signed-out desktop/mobile checks; broker confirms identity, brokerage, license/contact and notice. | Destination/domain and review pending. Cutover 1 prerequisite and ongoing. |
| TAH/wiki/crawler/history: /tah*, /news/tah, /worldoftah; /api/tah*, /api/texas-history*, crawler/heartbeat | Shared/unknown: personal archive intent, shared Supabase/crawler | Export selected .tah and catalog to local Docker/files with manifest/checksums; retain source history. No crawler credentials or Supabase clients in personal target. | Local restore; catalog/object counts and hashes reconcile; routes work without remote storage; provenance/license kept. | User reported cartridges at 3.525 GB/39,686 files; earlier S3 list returned 402. Current count/deletion unverified. Cutover 4; no storage action here. |
| Personal games/art/learning: /play-jamie*, /beach-volleyball, /retail-clash, /pulse-quest, /storytime, /abidan, /scythe, /vibe-lab, /atlas | Personal or unknown; some share business shell/API/Supabase | Port only selected self-contained content into minimal personal app. Initial deployable allowlist is empty. | Standalone build and browser/keyboard checks with commercial secrets absent and no commercial API/store/wildcard. | Transitive imports, purpose, licenses, AI/storage use need review. Cutover 5. |

## Hostnames, API, webhooks and schedules

Read-only Vercel observations: sunsetpulse.app → www.sunsetpulse.app (307), www.sunsetpulse.app, *.sunsetpulse.app and sunset-pulse.vercel.app. Project metadata also lists sunset-pulse-tahsrzs-projects.vercel.app and sunset-pulse-git-main-tahsrzs-projects.vercel.app. Latest production-target deployment READY from main SHA 6c5a88d; recent READY previews from codex branches were seen. No route-by-route health check.

L3's luxelandlifestyle.com identifies BoldTrail, is not a Sunset Pulse project domain and must not be repointed or used for personal capture without L3 agreement. DNS selects hosts, not paths: /iabs, /seller-plan, listing, booking and tenant URLs need an HTTP host/redirect or replacement page. Keep a commercial rollback host during overlap. Do not make Hobby a commercial redirect service. Project SSO reports enabled except custom domains; not a health check.

Source API/webhook families include Supabase auth/session callbacks; checkout, Stripe and billing; Telnyx voice/SMS and scheduling; Verifone POS; Telegram; seller email/delivery; CMS/Vibe publishing; MLS sync; lead capture/notifications; tenant projection; Atlas/agent operations. These do not prove active credentials/events. Keep callbacks on commercial host until config and pending deliveries reconcile. Never expose secrets or create/replay events here.

The nine base cron entries and one local working-tree addition below are source-confirmed in apps/pulse/vercel.json; deployed status was not verified. None belongs in the personal build.

| Path | Source schedule | Class | Destination / shutdown evidence |
| --- | --- | --- | --- |
| /api/billing/grace-expiry/cron | 0 12 * * * | Commercial | Commercial billing or explicit closure; reconcile expiries. |
| /api/notifications/high-intent/cron | */5 * * * * | Commercial | Verified CRM task/notification; inspect deliveries/opt-outs. |
| /api/admin/profit/baseline/cron | 15 12 * * * | Commercial | Archive/migrate baseline and audit evidence. |
| /api/admin/profit/checkpoints/cron | 30 12 * * * | Commercial | Retain shadow checkpoints until owner review. |
| /api/admin/agent-leads/cma-retention/cron | 0 12 * * * | Commercial | Complete/transfer CMA retention and deletion receipts. |
| /api/atlas/processes/health | 0 * * * * | Unknown/shared | Identify monitored process; move or stop with owner. |
| /api/tenancy/domain-projection/cron | */5 * * * * | Commercial/tenant | Reconcile domain queue; retain until tenant destinations exist. |
| /api/admin/automations/hotlist-email/cron | 0 * * * * | Commercial | Reconcile licensed outreach/consent; move to approved owner. |
| /api/admin/automations/hotlist-email/worker | */5 * * * * | Commercial workflow only | Drain/reconcile workflow leases and receipts; preserve idempotency. Local source was split; deployment not verified. |
| /api/admin/scan-upload-maintenance/cron | */5 * * * * | Shared scan/storage operations | Reconcile scan reservations and inspect storage health. Added in local source split; not deployed. |

## Stores, identity and providers

| Component | Classification / evidence | Migration and preservation requirement |
| --- | --- | --- |
| Supabase Postgres/Auth/Storage, SUPABASE_URL, NEXT_PUBLIC_SUPABASE_URL, anon/service-role variable names, wrappers and callback | Shared/commercial; integration in source, datasets/health not read | Map tables/RLS/profile owners; export schema/data/access rules, restore and reconcile. No credential in personal build. |
| Supabase Storage cartridges archive | Shared/unknown; user-reported 39,686/3.525 GB; prior list HTTP 402 | Local export with catalog/object manifest and checksum/count reconciliation. Current remote count/deletion unverified; no deletion here. |
| MongoDB/Mongoose MONGODB_URI, Prisma/PostgreSQL and SQL repositories | Commercial/shared/unknown by collection/table | Inventory real vs fixture data, owners and dependencies. Export/restore separately; SQL does not cover Mongo. No production DB connection used. |
| OpenRESync raw listing DB/media, MLS source | Commercial/licensed; source env names OPENRESYNC_RAW_DATABASE_URL/table settings | Confirm license/account/retention; no MLS key/data in personal target. |
| PowerSync cache, local SQL journals, LanceDB/TAH/filesystem crawler | Shared/unknown; cache vs authority unclear | Keep local research separate; no sync URL/business DB in personal app. |
| Supabase profiles/session, NextAuth variables, Google OAuth, invitation and signing tokens | Commercial/shared identity | Keep callbacks/cookies/token secrets out of personal target; reconcile invites/sessions/unexpired links before revocation. |
| Resend and Supabase welcome-email function | Commercial/shared | One business sender per cohort; verify sender DNS, replies, opt-outs, pending sends, retention, billing. |
| Telnyx SMS/voice and Grill relay | Commercial/unknown | Confirm account/number/callbacks/use/opt-outs/charges; do not port or stop number during prep. |
| Stripe checkout/site billing/webhook ledger/shadow outcomes; STRIPE_* | Commercial; no account read available | Reconcile customers/subscriptions, pending events, refunds/disputes, tax/retention before migration. |
| Verifone POS | Commercial food service | Preserve settlement/order mappings and callbacks; operator and activity unverified. |
| Groq, Google Generative AI, OpenAI, Anthropic/OpenRouter keys, AI SDK, LangChain/LangGraph, VoltAgent | Shared/commercial/unknown | Preserve useful prompts; pause duplicated business assistant only after logs/data duties reviewed. No model keys or commercial context in personal target; usage unknown. |
| TensorZero, Langfuse, OpenTelemetry | Shared/commercial observability | Set trace retention/redaction and transfer evidence before stopping export; usage unknown. |
| Mapbox, Cloudinary, Google maps/geocoding, ATTOM, NTREIS/Matrix/OpenRESync | Commercial/licensed | Confirm vendor license, paid minimum and export; no keys/listing/customer data in personal app. |
| Telegram, Pusher, news/search/animal APIs | Unknown/shared | Verify owners/users/licenses/callbacks/cost; exclude by default. Source does not prove active use. |

## Public links, commercial obligations and costs

Code includes /iabs and /compliance/tahsin-reza-real-broker-iabs.pdf, contracts, representation and signing pages. Seller offer, agent-site, footer, email and signature copies may contain old Pulse links. Inventory these at cutover; replace only after approved business URL is live, then test signed out. TREC guidance is linked by the plan; broker owns final copy/identity. No customer records, secrets or invoice identifiers are in this doc.

Active tenants, Stripe subscriptions, orders/POS, signed packets, MLS license, customer support and retention duties are unknown, not presumed absent. Reconcile from authoritative provider sources before shutdown.

No provider charge, renewal date or savings was verified. Vercel billing API returned 404 Plan not found; plan/amount unknown. v0, AI API, data, email/SMS, domain/mailbox and licensed data costs are separate entries in the private register. Do not calculate savings from unknowns.

## Personal build target and allowlist

Companion files: personal-deployment-allowlist-2026-12-10.json and commercial-cron-inventory-2026-12-10.json.

Proposed target: independent apps/personal-pulse and Vercel project; Taz selected sunsetpulse.app and www.sunsetpulse.app for the personal-only site, with the currently observed apex-to-www redirect preserved. Standalone build/package; no apps/pulse imports, shared handlers/env groups, tenant aliases or data stores. Keep *.sunsetpulse.app off the personal project. Hobby only for genuinely personal/noncommercial use. Do not move the mixed monorepo project to Hobby.

The approved personal route list is `/` and `/play/chess`, following local browser acceptance. Remaining manual-port candidates are /play-jamie/tetris, /play-jamie/poker, /play-jamie/volley, /play-jamie/crash-bash and /beach-volleyball; they are not approved. Keep the personal shell independent of FieldbookShell/global layout and review transitive code, model calls, storage and licenses before adding another route.

Exclude all other routes, especially real-estate/IDX/search/intake; realtor workspace; contracts/signing/IABS; tenant/CMS/Vibes; admin; CRM/scheduling; Jamie/AI APIs; scans; Grill/orders/POS; billing; webhooks; crawler/TAH remote storage; /sites/[site]/**. No /api, auth, webhook, worker or cron. Exclude *.sunsetpulse.app and business aliases. No Supabase, Mongo, Prisma/Postgres, OpenRESync, PowerSync, Stripe, Resend, Telnyx, Verifone, model, MLS, maps, Cloudinary, Telegram or production Vercel credentials. Omit public build vars unless a reviewed static route needs one.

## Ordered migration queue

1. LUNA-STACK-001: this evidence-backed inventory, fail-closed allowlist, cron manifest and private cost template.
2. Reconcile tenant/customer roster, subscriptions, orders, signed packets, MLS permissions, active jobs, retention, public/preview links and provider charges; prepare read-only exports. No writes/deletion.
3. LUNA-STACK-002: verify Taz's own Lofty package, lead ownership/export, website/domain entitlement and inherited automation; confirm L3 BoldTrail routing/domain authority. Prepare controlled test without real contact.
4. LUNA-STACK-003/004: draft native seller plan and reviewed content; prove consent, IABS, source and manual follow-up after access.
5. Per workload: backup/export, restore rehearsal, stable-ID/count/hash reconciliation, public notice/legacy URL update, pending-job drain, provider callback change, one tenant/cohort at a time and commercial rollback.
6. Personal isolation: scaffold empty apps/personal-pulse; port one game without shared imports; build/browser/keyboard accept with commercial secrets absent.
7. Reconcile live tenants, contacts, orders, payments, webhooks, documents, MLS, legacy links and commercial rollback. Then request Taz's approval for specific DNS/provider/schedule/billing actions.
8. Verify invoice, renewal/effective date, plan terms, add-ons, overages, v0 and replacement costs. Only then decide whether remainder qualifies for Hobby.

Backup/cutover gate: export schema, tenant/domain map, object manifest and permitted records/audit/consent evidence into controlled business storage; restore and compare stable IDs/counts/hashes. Don't copy team contacts or MLS assets without authority. Reconcile queued jobs, payments/refunds, callbacks, bookings, reminders, replies/opt-outs, signed packets, CMA retention and scans before stopping workers. Rollback to previous commercial host/data/provider with reconciled idempotent work; never route commercial traffic to Hobby. Stop a cron only after checking deployed schedule, lease/queue, last success, next item and replacement owner; deployment state remains unverified.

Downgrade readiness:
- [ ] Each live tenant/customer accepted migration or explicit retirement; domain and redirect approvals recorded.
- [ ] Orders, payments/subscriptions, refunds/disputes, callbacks, docs, bookings, leads and support promises reconciled.
- [ ] CRM/transaction, consent, tax, audit, MLS, email/SMS suppression and privacy records exported/restored and approved.
- [ ] Ten working-tree source schedules reconciled against deployment; pending work drained or assigned.
- [ ] IABS/notice, offer, signature/email links, legacy URLs and commercial rollback pass signed-out checks.
- [ ] Personal app is separate project/domain/build with accepted routes only; no wildcard, commercial API/store/credential or cron.
- [ ] Vercel plan/invoice/renewal/effective date, add-ons/overages, v0 and separate charges verified.
- [ ] Taz approves each production, DNS/domain, provider, schedule, deletion or billing action at cutover.

**First safe implementation slice:** the independent static app and local Chess route are implemented and passed local browser/keyboard acceptance. Only `/` and `/play/chess` are approved in the source route allowlist; no deployment is included.

Public legal/document URLs found in source:
- https://www.sunsetpulse.app/iabs (application disclosure route; domain attachment verified, HTTP route not probed)
- https://www.sunsetpulse.app/compliance/tahsin-reza-real-broker-iabs.pdf (configured PDF path; file exists in public/compliance in source; HTTP response not probed)
- https://www.trec.texas.gov/forms/consumer-protection-notice (external TREC Consumer Protection Notice linked from Footer.jsx; destination not probed)
The application config is apps/pulse/config/brokerage-disclosure.json; the footer is apps/pulse/components/Footer.jsx. Preserve the PDF and the TREC notice link through business-host migration and revalidate the content and live response with broker approval.

## Personal app implementation ledger — 2026-12-10

Scaffolded apps/personal-pulse as a separate static-export package with its own package-lock, layout, stylesheet and landing page. Next output tracing is pinned to the app directory. The route inventory remains fail-closed: no route is approved and nothing was deployed. TypeScript check and Next.js production static build both passed; generated output contains only / and /_not-found. No API/auth directories, cron config, commercial environment variables, shared Pulse imports or network fetches were found in the app source. Browser acceptance was later completed locally for both extensionless routes.

Chess candidate review: JamieChessGame has no network call and uses browser localStorage, but its source imports the shared Pulse Button, ChessBoard, CapturedPieces, utility alias, chess.js and lucide-react. It has not been copied. A route-local implementation and dependency/license review are still required before adding it to the allowlist.

## Owner-confirmed scope update — 2026-12-10

Taz reports that there are no paying tenants, active orders or subscriptions, real client records, or signed documents in Sunset Pulse. This reduces the expected migration scope. It is an owner statement, not an independent database, Stripe, POS, or document-store reconciliation; preserve the checklist gate until a read-only source/account check confirms there are no remaining records, queued events, fees, or retention duties.

## Temporary deactivation decision — 2026-12-10

Taz authorized temporarily deactivating the commercial seller funnel while no approved business destination is available. This authorizes planning for a reversible outage of that experience; it does not authorize deletion, source/history changes, customer-facing notices, or a project-wide outage. The existing Vercel project is shared by `sunsetpulse.app`, `www.sunsetpulse.app`, `*.sunsetpulse.app`, `sunset-pulse.vercel.app`, and mixed commercial, personal and operational routes.

The Vercel project-wide pause was attempted and rejected by automatic approval review because it would block the whole production deployment, wildcard domains and APIs, including unrelated Sunset Pulse routes. No production setting changed. Taz has since confirmed the target is a genuinely personal, unrelated static app; keep the current mixed project online until its business routes/domains and jobs are reconciled and the personal-only replacement is reviewed.

Latest read-only confirmation before the rejected pause: project `sunset-pulse`, ID `prj_EkrxJi7uHCqq1HztPygeYTj57gYs`; production deployment `dpl_4cTLBX6GYpGjMs3ErCXkz7sHwDW6` READY from main SHA `6c5a88db58c2d47ff9a8aa832a4cb319c49696fe`; four attached production domains include the custom apex, `www`, `*.sunsetpulse.app`, and `sunset-pulse.vercel.app`. Project is not currently paused. Personal app remains local and not deployed; the source allowlist now approves only `/` and `/play/chess` after browser/keyboard acceptance.

## Commercial/personal service separation — 2026-12-10

New architecture artifact: `docs/COMMERCIAL_SERVICE_BOUNDARY_PLAN_2026-12-10.md`; machine-readable ownership and gating record: `docs/commercial-service-boundary-2026-12-10.json`; exhaustive route-file manifest: `docs/commercial-service-routes-2026-12-10.json`. `apps/pulse` is confirmed mixed and must not receive a whole-app gate. Extract reviewed commercial route families to a new `apps/commercial-pulse` service; keep `apps/personal-pulse` static and independent, with no shared router/proxy/domain or commercial credentials. The commercial host remains undecided; no paid provisioning or domain transfer is authorized.

Schedule review showed `/api/atlas/processes/health` reads the Wikipedia heartbeat and may send operational alerts; it is shared research, not a commercial worker. The hotlist worker has been split in local source: `/api/admin/automations/hotlist-email/worker` now processes workflow jobs, while `/api/admin/scan-upload-maintenance/cron` reconciles scan reservations and inspects shared storage health. This changes source from nine schedules to ten and would add one invocation every five minutes if deployed. Nothing was deployed; actual configured schedules are unverified. The other seven original schedules are commercial candidates, subject to deployment and queue reconciliation. No runtime gate was left in `apps/pulse`; the service off switch belongs in the extracted app.

An isolated `apps/commercial-pulse` Next.js shell now exists with a default 503 maintenance gate. The gate requires the isolated deployment role and explicit enablement, plus a separate production approval flag. The static `/iabs` route, public brokerage disclosure record and PDF have been copied and listed in `apps/commercial-pulse/service-manifest.json`; public enablement remains empty. `npm run build` passed against the already-installed matching Next/React dependency tree, and the copied PDF SHA-256 matches its source. Per the 2026-12-11 direction, this shell is now a closed local archive, not part of the Hobby target; it is not deployed or attached to a domain and has no database/provider clients, credentials, callbacks or schedules.

`apps/commercial-pulse/scripts/preflight-commercial-service.mjs` is now wired before the app build. The preflight passed and asserts manifest-to-route agreement, no public enablement or cron jobs, no API routes, known dependencies, source provenance, and required closed-mode gate settings. Browser acceptance later passed locally through a static server that maps extensionless routes to exported HTML.

## Owner direction update — 2026-12-11

Taz confirms the intended Vercel Hobby deployment is genuinely personal and unrelated to his real-estate work; Realtor work moves to a different system. He authorized excluding MLS access and other private business capabilities from the personal build. This supersedes the earlier plan to deploy a new Commercial Pulse service as part of the downgrade. Keep the commercial extraction shell closed and local; preserve the mixed source, credentials, data and history, but do not copy them into the Hobby build or delete them as part of this work.

Added `apps/personal-pulse/scripts/preflight-personal-build.mjs` and wired it before the static build. It checks for MLS/business provider references, private business workflows, API/auth routes, environment files, network calls, cron/rewrites, unexpected dependencies, and unapproved routes. It passed for two candidate routes (`/` and `/play/chess`), zero APIs, and no detected business integrations. Local browser acceptance later passed for both static routes; the allowlist now approves only `/` and `/play/chess`. This preflight is a source-boundary check, not a scan of existing Vercel production environment groups or the live deployment.

The live mixed Vercel project, its domains, credentials, schedules, and data stores remain unchanged. The Personal Pulse `npm run build` now runs the preflight first and passed; static output contains only `/`, `/play/chess`, and `/_not-found`. Local browser acceptance later passed for the two personal routes; only `/` and `/play/chess` are now approved in the source allowlist. Next: verify the clean static production export, then review exact project-root/domain/environment/schedule cutover settings. Do not cut over or downgrade until business domains/legal links and deployed jobs/storage obligations are reconciled.

## Personal hostname decision — 2026-12-11

Taz chose to retain `sunsetpulse.app` and `www.sunsetpulse.app` for the genuinely personal site. The read-only inventory observed apex-to-www redirection. Keep `*.sunsetpulse.app` off the Personal Pulse project because it currently covers tenant/business subdomains; move or retire those separately. This is a target-domain decision only: no DNS, Vercel attachment, production route, environment variable, or deployment was changed.



## Local personal-route browser acceptance — 2026-12-11

`apps/personal-pulse` was served locally from its static export with extensionless route mapping (matching the expected static-host path behavior). `/` rendered the personal-only landing page and linked to `/play/chess`. Direct navigation to `/play/chess` rendered the accessible chess board, selector, new-game/undo controls, and local-opponent disclosure. Keyboard acceptance selected the white pawn on a2 and moved it to a3 with Enter; the move list updated to `1. a3`. Returning to the home link rendered the landing page. No browser console errors were observed in the reviewed interaction.

`docs/personal-deployment-allowlist-2026-12-10.json` now approves only `/` and `/play/chess`, and the personal preflight reads the explicit `implementedRoutes` baseline. Local route acceptance is complete; no production deployment, domain attachment, DNS, environment configuration, or Vercel plan change was made. Downgrade remains blocked on reconciling the existing mixed project's business routes and legal links, deployed schedules and pending work, environment bindings, storage/data retention, and the old wildcard/domain attachment. Next safe slice: verify the clean static production export and continue the read-only cutover checklist. Production deployment and domain changes remain reserved for owner review.



## Personal production-build guard — 2026-12-11

Added `apps/personal-pulse/scripts/verify-personal-export.mjs` and wired it into `npm run build` after Next static export. It checks that generated HTML is exactly the approved routes, includes the not-found document, and contains no API path. The clean-copy production build and verifier passed. The original worktree's `out` directory is locked by a Windows process (`EBUSY`); an in-place build cannot currently replace it, so the clean-copy build was used to verify the exact source. No Vercel settings or production deployments changed. Taz will perform the Vercel billing action when the cutover is ready.

## Fresh production route spot check — 2026-12-11

Signed-out browser inspection confirmed `/iabs` and its linked IABS 1-2 PDF currently match the repository source. This supersedes the older web-index snapshot mismatch; no legal disclosure was modified. `/seller-plan` currently serves an active seller request form. Nothing was entered or submitted. The seller route must be moved to the separate business system or reversibly deactivated before repointing the personal domain. This is only a two-route spot check and not whole-site acceptance.
