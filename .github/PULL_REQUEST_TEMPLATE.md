## Outcome

<!-- What user/business outcome does this PR deliver? -->

## Scope

- Included:
- Explicitly excluded:

Task Contract / specification:

## Changes

<!-- Summarize the implementation and important design decisions. -->

## Verification evidence

| Check | Command | Result |
|---|---|---|
| Lint | `npm run lint` | |
| Typecheck | `npm run typecheck` | |
| Tests | `npm test` | |
| Build | `npm run build` | |

Not executed and reason:

## Test coverage

<!-- New/changed tests, regression coverage, failure paths, authorization boundaries. -->

## Security and privacy

- [ ] No secrets, credentials, production data, or sensitive fixtures were added.
- [ ] Untrusted-input and authorization boundaries were reviewed.
- [ ] Logging and error responses do not expose sensitive data.
- [ ] CI/workflow permissions are unchanged, or the change is explained below.

Security impact / threat-model change:

## Dependencies and supply chain

- New dependency or major upgrade: Yes / No
- Purpose and alternatives considered:
- License, maintenance, and security review:

## Compatibility, data, and operations

- Public API impact:
- Schema/data migration:
- Configuration/environment variables:
- Observability impact:
- Deployment steps:
- Rollback/recovery:

## Execution provenance and review

- Task source: `linear` / `github` / `local`
- Executor: `cursor` / `manus` / `codex` / `human`
- Material co-implementers: none / list all
- Reviewer: `codex` / independent human / other approved verifier
- Review-fix owner: originating executor
- Linear issue and GitHub issue, when applicable:
- Independent verification performed (current head SHA):
- Reviewer unavailability fallback, when used:
- Residual concerns / follow-up work:

Policy reminders:

- Linear work requires verified Ready, exact project/repository/branch/environment, human assignee, empty Delegate, Task Contract and explicit human pickup.
- Cursor is primary; Manus is secondary only on explicit owner pickup. No execution-trigger labels, automatic delegation or duplicate issue mirroring.
- Codex is read-only by default as Principal Architect and independent reviewer.
- Codex may implement only work explicitly assigned by Nikolas.
- The final reviewer must differ from every material implementer.
- Codex may fix findings from its independent reviewer; material fixes require renewed independent review.
- Risk labels and separate approval comments are not required.
- Required CI is evidence, not merge authorization.
- Merge, deployment, secrets, permissions, repository settings, and production actions remain human-controlled.

## Manual merge checklist

- [ ] Nikolas reviewed the current diff and evidence.
- [ ] Required CI passed.
- [ ] No unresolved blocking findings remain.
- [ ] Merge and deployment remain manual.
