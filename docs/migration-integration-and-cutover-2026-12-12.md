# Combined migration review and cutover evidence

Updated December 12, 2026. The verified security repair `b5f7df1c` was integrated into the migration draft with source merge commit `a763bd83`. This is a review-branch integration, not a merge of either pull request into main. Main and production remain at `6c5a88db`.

## Source integration

- Repair PR #122 passed all six hosted jobs before integration: zero production audit findings, 2,171 unit tests, 26 inventory checks, database acceptance, public browser and editor tests.
- A non-destructive Git merge-tree check found no conflicts; the actual integration also completed cleanly. The resulting source preserves the personal static package, seller-intake pause, worker separation and the verified dependency/pipeline fixes.
- The combined migration commit must pass its own seven hosted jobs, including the separate Node 24 personal build. Earlier repair/personal results do not substitute for those exact combined-commit checks. Results are recorded in PR #121 and the local owner handoff as they complete.
- Neither PR has been merged into main. No production deployment, DNS, plan, live schedule, data or provider setting was changed. Git may create normal preview deployments when the draft branch is pushed.

## Read-only Vercel refresh

| Item | Observed result | Consequence |
| --- | --- | --- |
| Project | `sunset-pulse`, `prj_EkrxJi7uHCqq1HztPygeYTj57gYs`, framework Next.js | The existing mixed project is still the production host. |
| Configured Node version | `24.x` | The declared Node >=20.19.0 floor is satisfied by the configured major. A separate Node 24 repair build is being checked; project configuration alone does not establish a deployed runtime's exact version. |
| Latest production record | `dpl_4cTLBX6GYpGjMs3ErCXkz7sHwDW6`, READY, source `6c5a88db` | The reviewed repairs and personal app have not replaced production. READY alone does not establish every route's health. |
| Project domains | `sunsetpulse.app`, `www.sunsetpulse.app`, `*.sunsetpulse.app`, `sunset-pulse.vercel.app`, all reported verified | Only apex/www are intended for the eventual personal target. The wildcard and mixed-project aliases require separate reconciliation. |
| Apex behavior | 307 redirect to `www.sunsetpulse.app` | Preserve this chosen behavior at the reviewed personal cutover. |
| Non-production history | Complete current API query with `target=preview`: 43 records, 42 READY and one ERROR; provider records report null target | This is a deployment inventory, not proof of 42 live business sites. Review every old mixed-app deployment, alias and retention need before changing plan or removing services. No deletion was performed. |
| Build root / commands | Not returned by the connector's project summary | Do not infer the configured build root. Personal deployment must explicitly target `apps/personal-pulse`. |
| Environment binding metadata | HTTP 403 despite requesting `decrypt=false` | Variable names, targets and shared groups remain unverified. No values were requested or copied. |

The documented Vercel CLI fallback is not available locally: no `vercel` executable or existing CLI authentication was found in the checked standard locations. Repeating the unchanged denied API request is not a remedy. At cutover, the owner needs to provide an authorized metadata-only view of variable names, targets/shared assignments and project build settings; never paste secret values.

The local evidence folder is `C:/Users/Taz/SunsetPulse/output/migration-integration-2026-12-12/`. Its Vercel snapshot and preview list are read-only observations. Source cron configuration is still ten candidate entries versus nine at the production source base; the actually deployed schedules and pending work remain unverified.

## Disclosure destinations now verified anonymously

Both existing Google Drive files were downloaded without cookies or authorization headers. Each returned HTTP 200, began with a PDF signature and matched the checksum previously returned by Drive metadata:

| Document | Existing destination | Verified bytes |
| --- | --- | --- |
| Information About Brokerage Services | https://drive.google.com/file/d/1iLxu27AG1EtZFJ_PnLPB2znalTXI_NR5/view | 1,658,121 |
| Consumer Protection Notice | https://drive.google.com/file/d/1-igL_XZKZO2IwuxePnb5x8QMli0KcbgP/view | 199,953 |

This verifies anonymous PDF retrieval. The actual email signature and other business surfaces have not been edited, and old SunsetPulse links do not redirect automatically. The IABS email still differs from the newer signature email; review that contact detail before changing the document. No legal review or independent broker-license verification is claimed.

## Execution order after source review

1. Complete exact combined-commit checks and owner review. Keep main and production unchanged until the separately authorized release step.
2. When Lofty login works (expected December 14–15), follow the prepared personal-account pilot: inspect inherited senders/ownership, then test a controlled seller inquiry, next action and consultation. No import or outreach is activated by this document.
3. Reconcile business links, callbacks, deployed schedules/queues, storage/retention, provider obligations, tenant routing and the 43 non-production records. Each needs a named destination or an explicit retirement decision.
4. Obtain the missing metadata-only project/build/environment view and remaining provider/server compatibility evidence. Source references are candidates, not proof of configured services or charges.
5. Prepare an exact production/domain/job change set with rollback and acceptance checks. Taz handles the Vercel downgrade after those gates pass; no savings amount or downgrade date is assumed.
