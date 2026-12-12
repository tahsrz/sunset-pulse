# Legacy CI security and build repair

Prepared December 12, 2026. This patch starts from main `6c5a88db58c2d47ff9a8aa832a4cb319c49696fe`, independently of migration draft PR #121. It does not deploy or modify live data, DNS, schedules, provider settings or subscriptions.

## Failures being repaired

The [migration CI run](https://github.com/tahsrz/sunset-pulse/actions/runs/49036623757) exposed two independent blockers:

1. The legacy fresh install reported 12 production dependency vulnerabilities (2 moderate, 7 high, 3 critical). The test job stopped at its low-threshold audit, before unit tests.
2. The public E2E job's production build exhausted its roughly 2 GB JavaScript heap and exited 134 before the test server could start. No browser assertion result can be inferred from that failure.

## Dependency changes

| Package | Updated version | Scope and reason |
| --- | --- | --- |
| Next.js | Minimum 15.5.29 | Patch within the current 15.x line. |
| DOMPurify | 3.5.1 | Direct package and existing global override. |
| Effect | 3.22.1 | Existing override; fixes the transitive Prisma finding without downgrading Prisma. |
| ws | 8.23.0 | Existing override within 8.x. |
| cross-spawn | 7.1.1 | Override within the installed 7.x line. |
| MongoDB driver | 7.9.1 | Pinned driver containing the published security fixes. |
| Mongoose | 9.13.4 | Pinned compatible ODM using a patched 7.9.x driver. |

The lockfile was regenerated and the three retained overridden packages explicitly refreshed. `npm install --package-lock-only` alone retained old Effect, ws and cross-spawn entries; the final audit was taken after refreshing them. Audit thresholds are unchanged and no advisory is exempted.

The driver/ODM major updates are intentional compatibility work. [MongoDB's release notes](https://www.mongodb.com/docs/drivers/node/current/reference/release-notes/) identify the 7.9 security fix; the [Mongoose migration guide](https://mongoosejs.com/docs/migrating_to_9.html) describes required application changes. Root and app manifests now declare Node >=20.19.0, matching these packages.

## Application and CI compatibility

- The scan reconstruction intent uses a MongoDB update pipeline for an atomic append/reuse operation. Mongoose 9 rejects pipeline arrays unless the query opts in. An existing disposable-database regression reproduced that exact failure; this patch adds `updatePipeline: true` to that one query. Other updates retain the stricter default.
- Model interfaces now include the existing schema fields required by strict creation typing: menu agent scope, viral-asset acquisition fields, and lead fields exercised by the persistence tests. No `any` cast or disabled typecheck was added to bypass the stricter API.
- The operator asset endpoint validates the three types its database already supports. Unsupported values now return 400 before persistence instead of failing model validation as 500. Trimming and the omitted-type default are preserved; nine focused input/access tests pass.
- The E2E job sets `NODE_OPTIONS=--max-old-space-size=4096`. This changes the test job's process heap budget; it does not change production settings, skip its build, switch the public test to a development server, or suppress assertions.

## Verification record

- Production audit after the installed dependency update: **zero findings** at the existing low threshold.
- Disposable MongoDB 7.0 tests: **14 passed**. Four optional combined Auth/Storage cases were skipped by their existing opt-in gate; they are not claimed as passed.
- New real-database coverage verifies native ObjectId/projection/conditional mutations, lead defaults and cross-client BSON reads, required-field validation, and concurrent duplicate webhook uniqueness.
- Before the scoped pipeline fix, the existing reconstruction test failed with Mongoose's update-pipeline error. After the fix, that same test passed.
- Strict application typecheck: **passed**, with build errors still enabled.
- Focused asset input/access tests: **9 passed**.
- Full unit suite, final production build and hosted workflow results are recorded on the draft PR once execution completes. Do not treat the local audit/database passes as a complete release gate.

The fresh local install executed Prisma client generation and PowerSync asset generation. Install-generated PowerSync line-ending changes were verified and excluded from the patch. Local verification uses Node 23.3.0; the hosted job uses its declared runtime and a fresh install.

## Before production release

Verify the actual deployment runtime is Node >=20.19.0 and the server/authentication configuration supports driver 7.9.1. The driver supports MongoDB Server 4.4 or later; the isolated acceptance service here uses 7.0. No production server version or authentication mode was inferred from the repository. See [MongoDB's upgrade guide](https://www.mongodb.com/docs/drivers/node/current/reference/upgrade/).

Review and merge this repair independently when its checks pass. Then refresh the migration branch from main without discarding its existing work. Keep the public browser suite, database checks, unit checks and low-severity audit in place. No merge or deployment is performed by this handoff.
