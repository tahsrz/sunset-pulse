# Migration verification and next cutover steps

Verified December 12, 2026. The local source packet is ready for review. Production cutover and the Vercel downgrade are not ready.

**Integration update:** The verified repair `b5f7df1c` from PR #122 is now included in this draft branch through source merge `a763bd83`. Its six hosted checks passed before integration. This resolves the dependency/heap baseline described below in source; the combined migration needs its own exact-commit CI result. See [combined review and fresh cutover evidence](migration-integration-and-cutover-2026-12-12.md). Main and production are unchanged. Anonymous retrieval of both existing Drive disclosure PDFs now passes.

## Audit follow-up

Follow-up changes were already present in the migration worktree when this continuation started. They have now been checked independently against the December 11 audit:

| Finding | Verified result |
| --- | --- |
| Worker/storage test regression | Separate hotlist and scan-maintenance suites pass: 5 and 8 tests. Storage checks no longer depend on the hotlist route. |
| Personal helpers/imports bypassing the source check | The guard scans first-party helpers/components and resolves imports; its negative tests reject imported network helpers, outside-package code, aliases and unapproved packages. |
| Non-API handlers and non-HTML artifacts bypassing the boundary | All route handlers are rejected. The export inventory rejects unapproved JSON, scripts, PDFs, maps, payloads and other files, and checks reviewed assets by hash. |
| Untested seller-intake pause | 55 focused assertions pass across flag states, page rendering, request/measurement, consultation, guided lookup and sitemap behavior. Closed calls avoid provider/database work. |

The runtime pause remains local source behavior. It is not evidence that live seller intake has stopped or that the mixed deployment is suitable for Hobby.

## Checks executed

- Personal guard regressions: **33 passed**.
- Affected mixed-app tests: **95 passed across seven files**, including worker, seller pause, lead intake, offer measurement, saved-facts lookup and guided-preview tests.
- Personal typecheck: **passed**.
- Personal production static build: **passed after a fresh `npm ci`**, using Next 15.5.29, React/React DOM 19.0.0, TypeScript 6.0.2 and a scoped PostCSS 8.5.26 override.
- Personal production dependency audit: **passed, zero findings**, retaining `--audit-level=low`.
- Complete export verification: **passed**, 24 files: three HTML documents, two approved RSC payloads and 19 Next assets. Only `/` and `/play/chess` are accepted application routes.
- Local headless Chrome at 390×844 and 1440×900: **passed**. Homepage navigation, keyboard pawn move a2–a3, reset, and layout passed; no page errors, external requests or horizontal overflow were observed. `/seller-plan`, `/iabs` and `/api/leads` returned 404 on the local static test host.
- Worktree whitespace check: **passed**.

Verification ran from a source snapshot under `C:/Users/Taz/SunsetPulse/output/migration-continuation-2026-12-12/`, preserving the original worktree's generated output. Application tests used the root checkout's installed test dependencies; the final personal build used a copy of the standalone package's installed dependencies. An initial incomplete snapshot omitted supporting utility files; after adding those files, all seven affected suites passed together. The local runtime was Node 23.3.0.

Full mixed-app suite, production acceptance and hosted CI are not claimed as passing. The new Node 24 CI workflow provides a fresh standalone install, guard tests, typecheck, production build/export verification and production dependency audit. It contains no deployment step or Vercel credentials. Hosted execution must be checked on the review commit.

The original legacy root lockfile audit had **nine vulnerable packages (one moderate, five high, three critical)**; its hosted fresh install reported 12 propagated findings. These are historical baselines. The separately tested repair now included in this branch has zero findings and passed its hosted checks without lowering the threshold or downgrading Prisma. The combined commit's check remains required. Original evidence is `root-audit-before.json`; repair evidence is in `output/legacy-ci-repair-2026-12-12/` in the original workspace.

## Changes in this continuation

1. Verified the existing audit fixes rather than duplicating them.
2. Corrected the inventory's stale empty personal-route allowlist and the boundary manifest's stale route-approval status.
3. Updated the personal allowlist's verification record and README to describe the current checks and their limits.
4. Added `.github/workflows/personal-static.yml`, restricted to relevant personal-app changes and pinned to the verified v4 action commits. It uses Node 24 and retains the repository's low-severity production-audit threshold.
5. Replaced internal build-status wording on the personal homepage with a short personal-lab introduction and chess invitation. The application boundary stays in the README and build checks.
6. Prepared the source/evidence packet for a draft PR. No production deployment, DNS, account-plan, live schedule or provider setting was changed.
7. Updated both standalone package lockfiles to Next 15.5.29 and scoped PostCSS 8.5.26. The personal package was freshly installed, audited, built and browser-tested again. The optional commercial shell was not deployed.
8. Located and verified the existing publicly readable Drive disclosure files; see `commercial-link-cutover-2026-12-12.md`. No duplicate upload or sharing change was needed.
9. Taz confirmed on December 12 that working Lofty access is **not available yet**. Account-dependent CRM work remains queued; do not assume a connection or entitlement.

## Remaining cutover gates

| Gate | Next evidence or action |
| --- | --- |
| Exact review commit and CI | PR #121 now integrates the verified repair from PR #122. Verify all seven jobs on the exact combined commit before review; neither PR is merged into main. |
| Business and disclosure destinations | Existing public Drive replacements for IABS and consumer notice are verified and recorded in the link-cutover document. Apply them to signatures/business surfaces, then reconcile old URLs, listing, booking and other business links before cutover. A local seller pause does not resolve the rest of the site. |
| Existing project bindings | Inspect the configured build root, environment variable names/targets/shared groups, deployed schedules, wildcard/tenant aliases and old previews. Never copy secret values into this packet. |
| Data, jobs and provider obligations | Reconcile retained records, storage, callbacks, pending work and any financial obligations before disabling their current services. Owner-reported absence of customers is recorded separately from account evidence. |
| Lofty | Waiting for Taz's working account access. Then verify the personal Real-associated account's actual entitlement, native capture/follow-up and authorized L3 team lead routing before contact migration or custom integration. |
| Owner-controlled Vercel change | Taz already chose `sunsetpulse.app` and `www.sunsetpulse.app`; keep the wildcard excluded. He will handle the downgrade after reviewed deployment/domain/data/job cutover evidence is complete. |

The next technical step is checking the integrated migration commit and reviewing the drafts. Operational work remains business-link application, provider/job/data reconciliation, and missing project metadata. Lofty access is still required before its account-dependent pilot.
