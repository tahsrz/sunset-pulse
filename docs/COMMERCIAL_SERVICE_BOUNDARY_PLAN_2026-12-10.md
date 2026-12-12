# Commercial service boundary plan — 2026-12-10

## Goal

Keep the Vercel Hobby deployment genuinely personal and unrelated to real-estate business. Taz confirmed on 2026-12-11 that commercial/realtor work will move to a different system, and that MLS access and other private business capabilities must not be in the personal build. Preserve the existing mixed source and history; do not copy business credentials, private records, APIs, or schedules into the personal project.

The current production deployment is still a mixed commercial/personal app and is not ready to downgrade. Keep it unchanged until the independent static Personal Pulse build is accepted and production routes, domains, jobs, data stores, legal links, and credentials are reconciled. This plan now prioritizes a personal-only Hobby target; building or hosting Commercial Pulse is not required for that downgrade.

## Owner decision update — 2026-12-11

Taz confirms the intended Hobby deployment is genuinely personal and unrelated to real-estate business. Real-estate activity will use a different system. MLS access and other non-public/business capabilities are excluded. This supersedes the earlier recommendation to deploy a separate Commercial Pulse service as part of this downgrade: keep that shell closed and local, and do not expand it unless Taz later asks.

Taz chose to keep `sunsetpulse.app` and `www.sunsetpulse.app` for the personal-only site. Preserve the observed apex-to-www redirect at cutover; never attach `*.sunsetpulse.app` to the Hobby project. This records the target only; no live domain setting has changed.

The Hobby replacement is `apps/personal-pulse`, limited to personally useful static routes. Exclude all MLS/IDX, listings, seller/buyer leads, valuation, IABS/legal brokerage disclosures, client workspaces, contracts, scheduling for clients, business messaging, APIs, databases, credentials, private records, and cron jobs. Public real-estate content is excluded too when its purpose is lead generation or business support. Preserve the mixed source, data, credentials, and history in their current controlled locations; this preparation does not delete or change them.

The existing production project still contains mixed business routes, domains, schedules, and environment bindings, so Taz's intended use does not make that current deployment ready for Hobby. The new static target must pass preflight and browser acceptance; then production domains, schedules, secrets, storage, and legal links must be reconciled before any cutover or downgrade.

## Recommended shape

Use a dedicated personal-only static deployment for Vercel Hobby. Do not use it as a shared-domain router or proxy for business traffic.

Business work is handled in the separate system Taz selected for that purpose. Any Sunset Pulse deployment still used to support listings, lead acquisition, client service, or transactions remains business-purpose software even if it has one user or requires sign-in; do not put it on Hobby. If these Sunset Pulse commercial features are later needed, host them separately on a commercially permitted plan or platform. Preserve their source and history either way.

| Service | Current source | Host/plan | Traffic | Off control |
| --- | --- | --- | --- | --- |
| Personal Pulse | `apps/personal-pulse` | A personal-only Vercel Hobby project; retain `sunsetpulse.app` and `www.sunsetpulse.app` after reviewed cutover | Only individually accepted personal static routes | Disable or roll back the personal static deployment |
| Legacy mixed source | `apps/pulse`, plus the closed `apps/commercial-pulse` extraction shell | Preserve source/history; do not deploy the mixed app on Hobby | Existing routes, APIs, stores and jobs must be mapped to the separate business system, preserved offline, or explicitly retired | Retire the old deployment only after the personal replacement and operational/domain gates pass |
| Business system | External system selected by Taz; its entitlements are outside this code migration | Its own approved business account and hosting | Real-estate marketing, leads, licensed listing work, client communications and transaction operations | Use that system's approved access and account controls |

`apps/pulse` is a mixed monolith, not the Hobby deployment target. The generated source inventory contains 450 entries: 150 pages and 300 API/route handlers. Its provisional rules classify 260 as commercial candidates, 14 as personal candidates, and 176 as shared/unknown for manual review. These are path-based candidates, not runtime dependency proof. Use the inventory to reconcile the old production project; do not extract those routes into the Hobby app. Preserve source/history and move business activity to the separate system.

## Why not Vercel path-based microfrontends for this cutover

Vercel Microfrontends use a shared domain with a default app for unmatched paths; ordinary child paths can route to their child project at Vercel's edge, while feature-flagged paths first reach default-app middleware. That is useful for incremental migrations when the shared domain and every project are intentionally part of the same service boundary. For a strict personal/commercial separation, independent origins are simpler to reason about: the Hobby project must not proxy or forward seller, tenant, Grill, webhook, or API traffic. Keep hostnames and deployments independent; use direct domain ownership/routing only after a separate commercial destination is approved.

Vercel describes Hobby as personal/non-commercial and its Fair Use Guidelines say commercial usage requires Pro or Enterprise. A disabled menu link or user-facing feature flag does not remove commercial code, APIs, schedules, environment bindings, or traffic from the deployment. The personal allowlist therefore remains deny-by-default.

## Optional archived Commercial Pulse switch design — not active for the Hobby downgrade

The following access-gate design applies only if Taz later asks to host the business app separately. It is not part of the personal Hobby target, and no commercial deployment or provisioning is planned in this work.

The deployment boundary is the primary switch: pause only the isolated Commercial Pulse project. The access gate belongs in `apps/commercial-pulse`, after that app exists; do not add a global gate to `apps/pulse`, where it would block shared and research work too:

1. Create `apps/commercial-pulse/lib/service/access-mode.ts` with the closed union `enabled | maintenance`.
2. Require `PULSE_DEPLOYMENT_ROLE=commercial-isolated`; default that service to maintenance unless `PULSE_COMMERCIAL_ACCESS_MODE=enabled` is explicitly set. Unknown roles and modes fail closed.
3. Create `apps/commercial-pulse/middleware.ts` to return a static `503 Service Unavailable` page for pages and minimal `503` JSON for APIs without loading databases, providers or user data.
4. Keep webhook/callback paths explicitly named in the commercial route manifest. Before blocking a callback, reconcile provider, outstanding deliveries, retry policy and owner. Drain and move required callbacks first.
5. Guard extracted commercial workers before they dequeue, lease, send, bill or mutate records. The hotlist worker has been split in local source: workflow processing remains commercial; scan reservation reconciliation and storage health moved to a shared maintenance route. This is not deployed.
6. Add a candidate build preflight that reads the service manifest and checks every extracted route and commercial schedule. Refuse cutover if any route, callback or schedule is unmapped.
7. Add a private operator runbook: set maintenance, wait for in-flight requests, stop/verify schedules and queue leases, confirm callback disposition, then pause the commercial project. Restore in reverse order only after operator review.

The environment gate is not a substitute for the hosting plan boundary. Even with all requests returning maintenance, the commercial app remains commercial code and must stay on a commercially permitted host. Do not deploy this gate to the current shared project as a shortcut: it could disable unrelated personal/TAH/Grill traffic and does not make the mixed project Hobby eligible.

## Code-level work packets

The previous Commercial Pulse extraction packets below are retained as architecture history. For the current Hobby objective, C2/C3 are paused: do not deploy the commercial shell. Execute C4 (personal isolation) and the personal-only cutover gates instead.

### C1 — Record and validate ownership

1. `docs/commercial-migration-inventory-2026-12-10.md` and `docs/commercial-service-routes-2026-12-10.json`: map every route file and each of the ten current source schedules to commercial, personal-candidate or shared/unknown ownership. The base commit had nine schedules; deployment state is unverified.
2. `docs/personal-deployment-allowlist-2026-12-10.json`: add only individually browser-accepted routes to `approvedDeploymentRoutes`; local approval does not authorize deployment; preserve the hard rule prohibiting rewrites, proxying, shared domains and imports into Commercial Pulse.
3. `apps/pulse/vercel.json`: keep current production schedules unchanged until their deployed state and pending work are reconciled. Do not move any cron to `apps/personal-pulse`; retire or assign business schedules to the separate business system.
4. `apps/personal-pulse/README.md`: document that its project uses a personal-only hostname and cannot join the commercial domain's routing group.

### C2 — Archived optional commercial extraction (paused for this downgrade)

1. `apps/commercial-pulse` now has an independent Next.js app root and package manifest; it is not yet part of the root workspace or deployed.
2. `/iabs` is the first extracted route: its page, disclosure component, public brokerage JSON, and disclosure PDF are listed in `apps/commercial-pulse/service-manifest.json`. Public enablement remains empty; preserve the old route and legal links until an approved business host and cutover.
3. The shell's `middleware.ts` returns a static `503` maintenance page or JSON for all requests by default, without loading business providers.
4. The gate requires `PULSE_DEPLOYMENT_ROLE=commercial-isolated` and `PULSE_COMMERCIAL_ACCESS_MODE=enabled`; in production it also requires `PULSE_COMMERCIAL_PRODUCTION_APPROVED=true`.
5. Move only schedules owned by extracted commercial route families. Atlas health and scan-upload maintenance are shared/research; hotlist workflow processing is now commercial-only in local source. Confirm deployed schedules and queue ownership before any move.
6. `apps/commercial-pulse/scripts/preflight-commercial-service.mjs` now fails the build if extracted routes do not match the service manifest, public enablement or cron schedules are added, API handlers appear, route dependencies are missing, unexpected runtime dependencies are added, or the closed middleware gate is weakened.

### C3 — Optional commercial deployment (paused; not part of this downgrade)

1. Create `apps/commercial-pulse` as an independently buildable application and extract commercial route groups from `apps/pulse` with only their required shared modules. Keep commercial credentials, provider connections and datastore access separate from personal and research services.
2. Keep its candidate hostname private/protected during migration. Do not attach `sunsetpulse.app`, `www.sunsetpulse.app`, or `*.sunsetpulse.app` until destination, legal documents, seller links, callbacks, database reconciliation and rollback are accepted.
3. Set the isolated project's build command to `npm run preflight:commercial-service && npm run build`; its preview env must set `PULSE_DEPLOYMENT_ROLE=commercial-isolated` and `PULSE_COMMERCIAL_ACCESS_MODE=maintenance`. A production `enabled` build also requires `PULSE_COMMERCIAL_PRODUCTION_APPROVED=true`.
4. Build the extracted commercial app; inventory and reconcile only the variables it needs, without copying any to the personal or research projects.
5. Confirm the host's project-pause operation blocks page, API, webhook and cron access, and confirm the tested unpause path.
6. Run source/config checks and an isolated candidate smoke test with no real lead, order, email, SMS or payment side effects.

### C4 — Keep Personal Pulse independent

1. `apps/personal-pulse/next.config.ts`: retain `output: 'export'`.
2. `apps/personal-pulse/package.json` and lockfile: retain only dependencies required by accepted static routes.
3. Do not add `rewrites`, `microfrontends.json`, proxy middleware, shared env groups, `apps/pulse` imports, API routes, or cron jobs.
4. Retain `sunsetpulse.app` and `www.sunsetpulse.app` for the personal static site after business links and routes are resolved. Never attach `*.sunsetpulse.app` or tenant aliases to the Hobby project.
5. Verify static output and browser/keyboard flows with commercial environment variables absent. Add only accepted paths to the JSON allowlist.
6. `apps/personal-pulse/scripts/preflight-personal-build.mjs` must reject MLS/business provider references, private business data, API/auth routes, environment files, external network calls, cron/rewrites, unexpected dependencies, and unapproved routes. Run it before every build.

### C5 — Final cutover to a personal-only Hobby deployment

1. Back up/export and reconcile every store and provider record; owner-reported absence of customers is not a substitute for account checks.
2. Map business domains and legal/public links to the separate business system or explicit retirement; preserve the current site until this is reviewed.
3. Move and verify callback/domain ownership; stop replays and sends until each endpoint confirms its new owner.
4. Compare deployed schedules against both the nine-job base and ten-job working-tree source; disable or assign every job to the separate system/owner only after pending work and last/next runs are reconciled.
5. Test Personal Pulse independently. Confirm it has only personal content and no routes, data, credentials, host routing, APIs or schedules from `apps/pulse`.
6. Taz reviews the chosen personal hostnames (`sunsetpulse.app`, `www.sunsetpulse.app`), project root, environment configuration, rollback, and Vercel plan/bill before production routing change or downgrade. Keep the wildcard domain detached from the personal project.
7. Downgrade only after the replacement contains no business-purpose routes or traffic and the existing mixed project's business domains, environment, schedules, storage and legal links are resolved.

## Current state and immediate next slice

- Existing shared Vercel project `sunset-pulse` remains online. A project-wide pause was rejected because it would also stop unrelated route families. No production setting changed.
- Route review showed `apps/pulse` is too mixed for a whole-app gate: the Atlas health cron reads the Wikipedia heartbeat and can send alerts. The hotlist worker was split in local source so it now handles workflow jobs only; scan-upload reconciliation and shared storage health have a separate route. A global gate prototype was removed before deployment. No production change is authorized by this plan update.
- `apps/pulse/scripts/generate-deployment-route-inventory.mjs` and `inventory:deployment-routes` now generate a per-route ownership candidate manifest with 450 entries (260 commercial, 14 personal candidates, 176 shared/unknown). Path-based labels are provisional; shared/unknown routes default to manual review. The generated inventory is in `docs/commercial-service-routes-2026-12-10.json`.
- `apps/commercial-pulse` remains a closed local archive shell with an extracted `/iabs` business disclosure; it is not part of the Hobby target, and `/iabs` is expressly excluded from Personal Pulse. Its local build/preflight history is retained.
- Taz confirms the Hobby deployment is genuinely personal and unrelated to real-estate business. The separate business system owns all Realtor work; MLS/private integrations and business-purpose routes are excluded from Personal Pulse.
- Personal Pulse preflight and production static build passed; output contains only `/`, `/play/chess`, and `/_not-found`. Local browser acceptance passed for both extensionless routes; the chess board accepted keyboard input (`a2-a3`). The allowlist approves only `/` and `/play/chess`. This is route-level source approval only; no Vercel project, deployment, domain, or downgrade is approved.
- The Personal Pulse Vercel project is not configured. Taz chose to retain `sunsetpulse.app` and `www.sunsetpulse.app` for the personal site; domain changes are still pending cutover review. Do not provision, deploy, move domains, or downgrade until the personal build is accepted and cutover evidence is reviewed.
- Schedule evidence: the base commit has nine Vercel schedules; the working tree has ten because scan-upload maintenance was separated from the hotlist worker into `/api/admin/scan-upload-maintenance/cron` (`*/5 * * * *`). This adds one invocation every five minutes if deployed. It is source-only and has not been deployed; actual configured schedules remain unverified.
- `apps/personal-pulse/scripts/preflight-personal-build.mjs` is wired before the static build and passed for two personal candidate routes, zero API routes, and no detected MLS/business integrations or environment files. Browser acceptance for `/` and `/play/chess` is complete locally: both rendered, and keyboard Enter moved the chess pawn from `a2` to `a3`, with the move list updated. The clean-copy production static build and export-route verifier also passed. The pre-existing `out` folder remains locked in the original worktree (`EBUSY`), so the build was verified from a clean temporary copy. Next: review the source packet, then owner-controlled project-root/domain/environment/schedule cutover review; keep the mixed live project untouched until cutover approval.

## References

- [Vercel Microfrontends](https://vercel.com/docs/microfrontends): a default app owns `microfrontends.json`; child apps route by path under the group's shared domain.
- [Vercel Hobby Plan](https://vercel.com/docs/plans/hobby): Hobby is for personal projects and the plan restricts use to personal, non-commercial use.
- [Vercel Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines): commercial usage requires Pro or Enterprise.


## Read-only cutover worksheet — 2026-12-11

Added `docs/personal-cutover-readiness-2026-12-11.md` with the current Vercel project/domain/deployment evidence, local browser acceptance, exact blockers, and an ordered cutover gate. The connected Vercel API confirms four custom production domains and the apex-to-www 307 redirect. Project environment-variable listing is blocked by HTTP 403; Vercel CLI is unavailable here. Deployed cron state, configured project root/build settings, current plan/charges, and business data/provider retention are not yet verified. No production changes were made. Do not downgrade until those evidence gaps and business/legal link dispositions are resolved.

Read-only follow-up: the Vercel project reports zero platform route rules and is not in a Microfrontends group. The billing-charges API returns HTTP 404 `Plan not found`, which does not establish the plan or prove zero charges. Environment-variable metadata remains blocked by HTTP 403 and the Vercel CLI fallback is unavailable. Keep all billing, environment and deployed-cron facts marked unknown until owner-level evidence is available.

## Static export build guard — 2026-12-11

`apps/personal-pulse/scripts/verify-personal-export.mjs` now checks exported HTML routes against `policy.approvedDeploymentRoutes`, requires Next's not-found document, and rejects API output. `npm run build` runs this verification after `next build`. A production build from a clean temporary copy passed: exactly `index.html`, `play/chess.html`, and `404.html`; export verification reported only `/`, `/play/chess`, plus `/_not-found`, and no API output. The existing generated `apps/personal-pulse/out` folder is locked on this Windows checkout (`EBUSY`), so the direct in-place build couldn't clean it; no production change was made. Taz will handle Vercel when the cutover is actually ready. Current account-specific configuration/billing gaps remain tracked in `docs/personal-cutover-readiness-2026-12-11.md`.

Public-link spot check found a search-indexed `/iabs` snapshot that is three months old and differs from the current local disclosure source in form version, brokerage identity, and PDF destination. Treat this solely as a stale-content warning, not a current production fact. Resolve with responsible-broker review and a fresh signed-out browser check before repointing `www` or the apex. No disclosure was modified.

Fresh signed-out browser review supersedes the stale search-index IABS snapshot: the live `/iabs` page and linked PDF currently show the same IABS 1-2 source as the repository. The `/seller-plan` route is also live and displays an active seller-intake form; no data was entered or sent. Resolve that route through the other business system or the previously discussed reversible deactivation before any hostname reassignment. These spot checks do not establish full production health.

### Seller-intake pause guard — 2026-12-11

Prepared a default-closed server-side gate in `apps/pulse/lib/marketing/publicSellerIntake.server.ts`, controlled only by `PULSE_PUBLIC_SELLER_INTAKE_ENABLED=true`. When not explicitly enabled, the seller page shows a paused notice without a form; seller lead capture, event measurement, booking availability/reservations, and guided lookup are blocked, and the sitemap omits `/seller-plan`. Guided pages are not found. This is reversible and source-only; no env setting or production deployment was changed. After deployment, signed-out browser/API acceptance must confirm the paused notice and blocked actions before treating the funnel as deactivated. This does not satisfy the wider commercial separation or Hobby cutover checklist.
