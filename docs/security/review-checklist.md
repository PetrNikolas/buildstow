# Security Review Checklist

Use this checklist for sensitive, destructive, or trust-boundary-changing work.

## Scope and data flow

- [ ] Externally reachable surfaces and attacker-controlled inputs are identified.
- [ ] Sensitive assets and data classifications are identified.
- [ ] New external services, webhooks, background jobs, and outbound requests are documented.
- [ ] Trust-boundary or threat-model changes are reflected in `SECURITY.md` or an ADR.

## Identity and authorization

- [ ] Authentication is required where intended and tokens/sessions are validated correctly.
- [ ] Authorization checks principal, tenant, resource, and operation before every protected access/mutation.
- [ ] Denied and cross-tenant/user cases are tested.
- [ ] Privileged operations are auditable and cannot be triggered by identifier guessing alone.

## Input, output, and execution

- [ ] Untrusted input has schema, type, size, depth, count, and timeout limits.
- [ ] Queries are parameterized and mass assignment is prevented.
- [ ] Paths, archives, templates, shells, interpreters, and dynamic code are not attacker-controlled.
- [ ] Output is encoded for its destination context.
- [ ] Outbound requests restrict protocols, hosts, redirects, credentials, size, and timeout.

## Secrets and privacy

- [ ] No secrets or production data appear in Git, tests, logs, screenshots, prompts, or artifacts.
- [ ] Credentials are least-privileged and environment-specific.
- [ ] Logs and errors omit tokens, sensitive payloads, and internal implementation detail.
- [ ] Data minimization, retention, deletion, and backup implications are understood.

## Dependencies and supply chain

- [ ] New dependencies were approved and reviewed under the dependency policy.
- [ ] Lockfile changes match the manifest and contain no unexpected package/install-script changes.
- [ ] Known findings were assessed for reachability and impact.
- [ ] GitHub Actions use minimal permissions; non-GitHub actions are pinned to full SHAs.
- [ ] Untrusted PRs cannot access secrets, write tokens, release credentials, or self-hosted runners.

## Reliability and abuse

- [ ] Rate, concurrency, payload, memory, and execution limits prevent unbounded resource use.
- [ ] Retries are bounded and idempotent where needed.
- [ ] Partial failure, duplicate delivery, timeout, and rollback behavior are tested.
- [ ] Security checks fail closed and do not silently downgrade protection.

## Evidence and residual risk

- [ ] Relevant tests and scanners passed on the final revision.
- [ ] Findings are fixed or have owner-approved, time-bounded risk acceptance.
- [ ] Rollback/recovery evidence exists for destructive or production-impacting changes.
- [ ] Residual risks and monitoring are documented in the PR.
