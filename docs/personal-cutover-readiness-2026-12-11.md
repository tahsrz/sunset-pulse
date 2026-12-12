# Personal-only Vercel cutover readiness — 2026-12-11

This is a read-only cutover worksheet. It records the current evidence and the work needed before the mixed Vercel project can be replaced by a genuinely personal Hobby deployment. No production setting, domain, schedule, environment variable, deployment, or plan was changed.

## Personal build accepted locally

- Project source: `apps/personal-pulse`; static export only.
- Locally browser-accepted routes: `/` and `/play/chess`.
- `/` presents the personal-only build boundary and links to `/play/chess`.
- `/play/chess` renders its accessible chess board and controls. Keyboard Enter moved the white pawn from `a2` to `a3`; the move list reflected `1. a3`.
- The preflight passes with exactly two routes, zero API routes, no detected MLS/business integrations, no environment files, and no cron jobs. A clean-copy production build also passed and the new export verifier confirmed only the two approved HTML routes plus `404.html` and no API output.
- Approved source route allowlist is exactly `/` and `/play/chess`. This is not an approval to deploy or attach domains.

## Existing Vercel production project evidence

Read-only Vercel API calls on 2026-12-11 returned:

- Project `sunset-pulse` (`prj_EkrxJi7uHCqq1HztPygeYTj57gYs`), framework `nextjs`, owned by team `tahsrzs-projects`.
- Latest inspected production deployment: `dpl_4cTLBX6GYpGjMs3ErCXkz7sHwDW6`, state `READY`, source commit `6c5a88db58c2d47ff9a8aa832a4cb319c49696fe` on `main`. A READY state does not establish route health or Hobby eligibility.
- Four attached custom project domains: `*.sunsetpulse.app`, `www.sunsetpulse.app`, `sunsetpulse.app`, and `sunset-pulse.vercel.app`.
- The apex `sunsetpulse.app` is configured to redirect to `www.sunsetpulse.app` with HTTP 307. `www` has no project-level redirect. All four listed domains were verified.
- The project also reports generated Vercel deployment aliases. These are not custom hostnames to carry into the personal project's route allowlist.
- Team metadata confirms the team name/slug only. The current Vercel plan and whether downgrade is available were not verified.

## Access and evidence gaps

| Item | Current evidence | Blocker / next evidence needed |
| --- | --- | --- |
| Production environment variables | Read-only list request returned HTTP 403 `forbidden`: the connected Vercel identity cannot list project environment variables. No values were requested. | Vercel CLI is not installed in this execution environment. An owner with project settings access must inspect variable **names, target environments, and whether each is shared** without disclosing values, then map every commercial binding to removal, retirement, or a separate system. |
| Deployed cron configuration | Source has ten entries in the current working-tree `apps/pulse/vercel.json`; base revision had nine. The Vercel API tools available here did not expose the project's deployed cron inventory. | Compare the actual production schedule list and last/next run state against the ten source entries; identify in-flight/queued work before disabling or transferring each business job. |
| Project build root/settings | API project summary confirms framework and domains but did not return the configured root directory, build command, install command, Git connection, or build environment. | Capture these project settings read-only before creating the separate personal project. The personal target must point only to `apps/personal-pulse` and static output. |
| Business/legal URLs | `/iabs` and the brokerage PDF exist in the mixed production source; public routes are excluded from Personal Pulse. | Choose the separate system's legal/business destinations or explicitly retire those links, then verify every signature/footer/callback and public URL before moving apex/www. |
| Data, retention, and provider obligations | Owner reports no active paying tenants, orders/subscriptions, real clients, or signed documents. This has not been independently reconciled across stores/providers. | Inspect authorized read-only accounts and reconcile queued deliveries, jobs, storage objects, retention duties, and backups. Do not infer an empty account from the owner report alone. |
| Current plan and cost | Team metadata returned only team identity. The billing-charges endpoint returned HTTP 404 `Plan not found`. | This API error does not establish whether the account is Free, Hobby, Pro, or another plan, and provides no charge totals. Capture the plan name, current period charges/renewal, downgrade eligibility, and paid add-ons from the owner billing UI. Keep amounts and invoice details private. |

## Ordered cutover checklist

1. **Freeze the target boundary:** keep the personal source allowlist at `/` and `/play/chess`; keep MLS, seller/buyer, legal brokerage, tenant, Grill, API, auth, cron, commercial stores, and all commercial credentials excluded.
2. **Capture old-project settings:** record project root/build configuration, Git connection, all domains/redirects, environment-variable metadata, production schedules and deployment aliases. Do not copy secret values into this repository or the personal project.
3. **Reconcile operational evidence:** compare all ten source schedules with deployed schedules and pending work; identify provider callbacks, webhook retries, storage/data retention, and backups. Do not disable a job until its queue and owner are known.
4. **Resolve public business links:** provide a separate business destination or explicit retirement for IABS/legal disclosures, seller links, email signatures, provider callbacks, and any other public URL on `www.sunsetpulse.app`.
5. **Prepare the independent personal project:** configure root `apps/personal-pulse`, static export, no environment variables, no shared project/domain routing, no wildcard domain, no commercial store or cron. Review settings before deployment.
6. **Cut over apex and www only after review:** preserve the observed apex-to-www 307 behavior; attach only `sunsetpulse.app` and `www.sunsetpulse.app` to the personal static project. Keep `*.sunsetpulse.app` and the old project aliases detached from the personal target.
7. **Prove the cutover:** verify homepage and chess route on the custom host, confirm no business paths/API/cron/store/credentials are in the personal deployment, and confirm old business links have their separately reviewed disposition.
8. **Downgrade last:** verify the old mixed project's business traffic is gone or moved, data/retention obligations are met, every schedule and environment binding is reconciled, and the Vercel account plan/billing screen permits the downgrade. Preserve a rollback route on a commercially permitted host if any commercial traffic remains.

## Next safe implementation slice

Local implementation is ready for owner-controlled Vercel setup: the isolated source preflight, browser acceptance, static production build, and exported-route guard all pass. The direct build in the original worktree is temporarily blocked because Windows refuses to remove its existing `out` directory (`EBUSY`); the same source passed from a clean temporary copy, so the export contract is verified but the original local artifact folder remains unavailable. Keep Vercel untouched until the owner is ready. Remaining cutover evidence gaps are the environment-list 403, missing Vercel CLI fallback, unavailable deployed-cron evidence, unverified project root/build settings, unresolved business/legal destinations, unverified data/provider retention, and unknown current plan/charges.

## Additional Vercel read-only checks — 2026-12-11

- Project route-rule API returned zero configured Vercel-level route rules. This does not enumerate Next.js application routes.
- Microfrontends configuration lookup returned HTTP 404 `microfrontends_not_enabled`; the mixed project is not currently part of a Vercel Microfrontends group.
- Vercel billing charges lookup returned HTTP 404 `Plan not found`. This is an API/resource error, not evidence of a Free/Hobby plan or zero charges. The current plan and bill remain unknown.
- The connected Vercel CLI is unavailable, so the recommended CLI fallback for the environment-list permission error could not be used. No further request with the same permission was retried.


## Legacy public-link inventory — source references to resolve before host cutover

The mixed production domain is referenced directly or through its configured root-domain defaults. These are source references, not proof that each destination is currently receiving traffic:

| Surface | Source references | Cutover disposition |
| --- | --- | --- |
| Brokerage disclosure | `apps/pulse/components/Footer.jsx` links `/iabs` and the PDF; `apps/pulse/app/iabs/page.tsx`; `apps/pulse/components/property/IABSForm.tsx`; `apps/pulse/config/brokerage-disclosure.json` selects `/compliance/tahsin-reza-real-broker-iabs.pdf`; `apps/pulse/next.config.mjs` sets PDF response headers; public PDF is in `apps/pulse/public/compliance/`. | Keep the active disclosure on a business-controlled destination or formally retire/update its distribution links before the old host is repointed. Do not copy this business disclosure into Personal Pulse. |
| Seller/buyer acquisition | `apps/pulse/app/seller-plan/page.tsx`; `apps/pulse/components/lead-capture/journey/GuidedBuyerRequestForm.tsx`; `apps/pulse/components/lead-capture/journey/GuidedJourneyPrototype.tsx` link to `/iabs`. | Move those business workflows and links to Taz's separate business system or retire them before the custom hostname cutover. |
| Representation signature emails | `apps/pulse/app/api/signing/representation/route.ts` sends a `/sign/{token}` URL and defaults the public base URL to `https://sunsetpulse.app` when env values are absent. | No credentials or callback values copied. Identify pending packets/tokens and replace the signing host only after the destination and delivery obligations are confirmed. |
| Tenant sites and Jamie | `apps/pulse/lib/sites/tenantRouting.ts`, `apps/pulse/lib/sites/siteUrls.ts`, `apps/pulse/lib/tenancy/environment.ts`, `apps/pulse/lib/ai/publicGuide.ts`, and `apps/pulse/app/sites/[site]/[[...path]]/page.tsx` use the root domain, named `jamie.sunsetpulse.app`, or tenant subdomains. The wildcard `*.sunsetpulse.app` is attached to the mixed project. | Preserve tenant mappings/content, then transfer or retire each hostname and owned data. Never attach wildcard or tenant routing to Personal Pulse. Active tenant count and traffic remain unverified. |
| IDX widgets and customer-site links | `apps/pulse/components/IDXWidgetCreator.tsx` emits `sunsetpulse.app/widgets/{search,grid,map}.js`; `apps/pulse/components/sites/KcdGroupAreaMap.tsx` points to the old Explorer host; `apps/pulse/components/sites/KcdGroupSite.tsx` links to `www.sunsetpulse.app`. | Identify external embeds/customers and update or retire them before domain reassignment. Source presence does not prove active embeds. |
| Email, crawler, and internal alerts | `apps/pulse/supabase/functions/welcome-email/index.ts` links to `/login`; `apps/pulse/lib/wikipedia/crawl4aiWikipedia.ts` identifies `https://sunsetpulse.app/tah` as the crawler contact URL; lead/profit/Atlas alerts link to old `/admin/...` and `/atlas` routes. | Assign each sender/alert/crawler owner and replace or retire URLs; preserve opt-out and pending-message handling. The crawler URL is research-facing, not a personal app route. |

The Personal Pulse export verifier now also scans generated HTML and fails on `sunsetpulse.app` URLs and the known business route families. This protects the new static artifact; it does not repair links in the old mixed service or verify external traffic.

## Public production-link spot check — 2026-12-11

A web retrieval of `https://www.sunsetpulse.app/iabs` returned a search-indexed page snapshot marked “Crawled: 3 months ago,” not a live acceptance result. That snapshot showed an IABS version and brokerage identity different from the current local source configuration in `apps/pulse/config/brokerage-disclosure.json`; it also showed an external PDF destination while local source points at `/compliance/tahsin-reza-real-broker-iabs.pdf`. Do not assume either representation is current or correct based on this snapshot. A responsible-broker review and fresh signed-out desktop/mobile check are required before changing the hostname. The public snapshot is linked here: https://www.sunsetpulse.app/iabs.

The same web retrieval could not inspect the PDF or `/seller-plan`; that is a tool access limitation, not evidence those routes return 404. No live page, document, or disclosure was edited.

## Fresh signed-out browser route check — 2026-12-11

A fresh browser visit to `https://www.sunsetpulse.app/iabs` displayed the current source-consistent IABS 1-2 disclosure, with the expected local PDF link. Opening `https://www.sunsetpulse.app/compliance/tahsin-reza-real-broker-iabs.pdf` returned a PDF whose browser title matches the current Real Broker IABS 1-2 document. This supersedes the older indexed snapshot mismatch above; that snapshot was stale and should not be treated as current production evidence.

A fresh browser visit to `https://www.sunsetpulse.app/seller-plan` displayed the active seller conversation request form. No fields were filled and nothing was submitted. This proves the public seller-acquisition route is still live. Before repointing the personal hostname, move the intake to the other business system or apply the already-discussed reversible deactivation and verify that the public route no longer accepts requests. This route is commercial and cannot be included in a Hobby personal deployment.

This was a narrow signed-out browser spot check of two URLs; it does not establish that all current production routes, APIs, schedules, jobs, domains, or data services work correctly.

## Seller intake deactivation prepared in source — 2026-12-11

- Added `apps/pulse/lib/marketing/publicSellerIntake.server.ts`. Seller intake is disabled unless the server-only environment variable `PULSE_PUBLIC_SELLER_INTAKE_ENABLED` is exactly `true`.
- With the flag absent or false, `/seller-plan` renders a clear paused notice with no form, phone link, measurement beacon, or booking action. The sitemap omits this acquisition URL. Guided seller routes return not-found.
- The seller request, offer-measurement, consultation availability/reservation, and guided property-lookup handlers reject before database/provider work. Request and analytics endpoints use non-cacheable 503 responses; the development-only lookup returns not-found.
- Re-enabling requires deliberately setting the server-side flag to `true`; do not add it to the personal static deployment. This is source-only preparation: nothing has been deployed and current production may still show the active form until the commercial app is separately deployed with the flag unset.
- The route's deactivation does not remove public business/legal links elsewhere, disable the rest of the mixed app, reconcile schedules/data, or make the current project Hobby-ready.
