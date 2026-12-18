# Release and Deployment Process

Repository CI validates changes; it does not authorize deployment. Deployment remains a human-controlled operation.

## Preconditions

- Required checks pass on the exact commit to release.
- Owner approval is recorded.
- Task Contract and ADR requirements for sensitive, destructive, or trust-boundary-changing work are satisfied.
- Schema/configuration changes are documented and compatible with the rollout sequence.
- Rollback or recovery is practical and tested for risky changes.
- Required secrets and permissions exist in the deployment environment without being exposed to PR workflows.

## Recommended flow

1. Merge an approved PR into `main`.
2. Build an immutable artifact from the merged commit.
3. Run post-build verification and provenance checks.
4. Deploy to a non-production environment when available.
5. Run smoke tests and verify logs/metrics.
6. Require manual approval for production.
7. Deploy progressively when the platform supports it.
8. Verify health, error rate, latency, business signals, and migrations.
9. Roll back or disable the change when acceptance thresholds fail.

## Database changes

Prefer expand-and-contract migrations:

1. Add backward-compatible schema.
2. Deploy code that supports old and new representations.
3. Backfill with idempotent, observable jobs.
4. Switch reads/writes after verification.
5. Remove old schema in a separate release after the compatibility window.

Destructive migrations require backup evidence, explicit approval, and a tested recovery path.

## Release evidence

Record the commit, artifact/version, approver, deployment time, migration status, smoke-test result, and rollback outcome
when applicable.
