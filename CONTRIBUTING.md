# Contributing

## Before starting

1. Read `AGENTS.md`, `SECURITY.md`, and the closest nested instruction files.
2. Select exactly one execution lane before implementation:
   - verified Linear Ready issue → explicit human pickup in Cursor (Manus only on explicit owner pickup);
   - GitHub/local Task Contract → Nikolas with Cursor or explicit Manus pickup;
   - GitHub/local task explicitly assigned by Nikolas → Codex;
   - sensitive or destructive work → explicit owner-controlled execution.
3. Confirm the requested outcome, explicit non-goals, affected modules, verification commands, security impact, and rollback needs.
4. For changes involving authentication, secrets, personal/financial data, public APIs, schemas, infrastructure, deployment, destructive operations, or major dependencies, obtain explicit owner approval for the design or Task Contract before implementation.

Do not duplicate approved local work in Linear to start an agent. For Linear work, verify project/repo, branch/environment, Ready, human assignee, empty Delegate, Task Contract and explicit pickup. No execution-trigger labels or automatic coding-agent delegation. Codex may implement only
work explicitly assigned by Nikolas and must not create a parallel executor lane for work already assigned elsewhere. The
final independent reviewer must differ from every material implementer.

## Branches

Create a short-lived branch from the current default branch:

- `feat/<short-name>`
- `fix/<short-name>`
- `refactor/<short-name>`
- `docs/<short-name>`
- `chore/<short-name>`
- `security/<short-name>`
- `automation/<short-name>`

Do not work directly on a protected branch. Rebase or merge the current default branch before final verification when
necessary, but do not rewrite shared history without explicit agreement.

## Commits

Use Conventional Commits:

```text
feat(scope): add user preference endpoint
fix(auth): enforce tenant ownership
security(ci): reduce workflow token permissions
```

Keep commits coherent. Separate mechanical formatting or generated-file changes from behavioral changes when that
materially improves reviewability.

## Development workflow

1. Reproduce or specify the expected behavior.
2. Add or update tests that demonstrate the desired behavior or regression.
3. Implement the smallest maintainable change using the selected executor.
4. Run affected checks during iteration.
5. Run the full required suite before review.
6. Open a PR and record task source, executor, reviewer, and review-fix owner.
7. Run independent review after deterministic checks. Use risk-appropriate independent review. Codex is read-only by default and may review when it did not materially implement; otherwise use a different
   suitable agent or human.
8. Rerun affected checks and review after material fixes.
9. Review the final diff for scope, security, dependency, configuration, migration, API, and operational impact.
10. Nikolas decides whether the PR is ready to merge.

## Pull requests

- Use `type(scope): concise description` as the title.
- Complete `.github/PULL_REQUEST_TEMPLATE.md`.
- Keep one logical outcome per PR.
- Link the approved task/specification, Linear/GitHub issue, and ADR when applicable.
- Include migration, rollback, deployment, observability, and compatibility evidence when relevant.
- Do not mix routine dependency upgrades with feature work.
- Resolve required checks and material review comments before requesting the owner decision.
- The originating executor owns review fixes; verify the updated head SHA.
- For Codex implementation, Codex may apply findings from the independent reviewer; material fixes require renewed review.
- Do not add or require `risk:*` labels.
- Do not require separate approval comments.

AI review is advisory unless a repository ruleset explicitly marks a check as required. Deterministic tests, static
analysis, and Nikolas's manual merge decision remain authoritative. If Codex is unavailable, record the reason and use an
explicit independent human review rather than silently bypassing review.

## Review and merge

- The implementer must not be the only verifier for sensitive or destructive work.
- No material implementer performs the final independent review. Self-inspection is implementation evidence only.
- Nikolas reviews agent-generated changes before merge.
- Agents do not merge, deploy, publish, enable workflows, configure secrets, or enable auto-merge.
- A green `AI Governance / Human Approval` status, when present, means required CI is ready; it is not approval or merge authorization.
- Squash merge is the default unless preserving commit boundaries materially improves auditability.
- Delete the branch after merge.

## Definition of done

A change is done only when:

- approved scope and acceptance criteria are met;
- execution source, executor, reviewer, and review-fix owner are recorded;
- relevant tests cover behavior and failure paths;
- required CI checks pass;
- material Codex or human review findings are resolved by the originating executor;
- no known secret or sensitive data is introduced;
- dependency, schema, API, configuration, and deployment impacts are documented;
- rollback or recovery is defined where relevant;
- documentation and operational guidance are updated;
- residual concerns and follow-up work are explicit;
- Nikolas has manually decided to merge.
