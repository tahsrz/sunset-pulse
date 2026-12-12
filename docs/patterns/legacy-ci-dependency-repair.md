---
name: legacy-ci-dependency-repair
description: Repair the legacy production audit and verify database/framework compatibility.
last_updated: 2026-12-12
---

# Legacy CI dependency repair

## Steps

1. Inspect the exact hosted commit, failed step and log. Distinguish install/audit failure, build startup failure and actual test assertions.
2. Create an isolated current-main worktree. Preserve the dirty original checkout and existing migration branch.
3. Verify patched versions and migration requirements from package metadata and upstream guides. Keep compatible patches bounded; handle MongoDB/Mongoose together when the fixed driver requires it.
4. Update manifests and lockfile. Inspect resolved versions: npm can retain vulnerable transitive entries despite override changes; refresh those entries explicitly.
5. Run the low-threshold production audit, full unit suite, strict production build, and isolated database acceptance. The test runner permits only generated loopback database fixtures and removes its disposable containers.
6. Publish a draft PR with exact evidence and wait for the relevant hosted results. Keep audit/type/browser/database checks intact; do not merge or deploy as part of the repair.

## Gotchas

- Mongoose 9 requires a per-query `updatePipeline: true` for reviewed pipeline arrays. Do not enable it globally.
- Stricter `create()` typing can expose incomplete schema interfaces. Correct the declared fields rather than casting away the error.
- A fresh checkout lacks ignored Next type declarations until Next generates them; distinguish that setup issue from missing tracked assets.
- npm postinstall generates PowerSync assets. Inspect and exclude unrelated generated changes.
- A larger CI heap is a candidate fix until the original production build and browser assertions actually run successfully.

## Verify

- Resolved dependency versions and low audit threshold are checked.
- Database tests use a loopback fixture and report optional skipped suites separately.
- Failure evidence is preserved; final results belong to the exact draft commit.
- Production runtime/server/authentication compatibility remains a release check.
