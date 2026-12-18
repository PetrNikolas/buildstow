# Task Contract Template

Use this document for non-trivial, sensitive, cross-cutting, or agent-executed changes. Store the completed contract with
the task, issue, or repository documentation. The owner decides whether the contract is sufficient before assigning work.

## Outcome

One observable user or business result.

## Source and ownership

- Task source: `linear`, `github`, or `local`
- Repository: `owner/repository`
- Canonical Linear project/issue and exact repository mapping (when sourced from Linear):
- Executor: `cursor`, `manus`, `codex`, or `human`
- Material co-implementers: list every agent or person who will materially change the implementation
- Reviewer: an agent or human different from every material implementer; normally `codex` when Codex does not implement
- Review-fix owner: originating executor

Rules:

- Cursor is the primary human-guided executor for selected Linear or local work; Manus is secondary only on explicit owner pickup.
- Codex is read-only by default; use risk-appropriate independent review, never self-review.
- Work explicitly assigned by Nikolas may use Codex as executor and a different suitable agent or human as reviewer.
- Codex may apply findings from its independent reviewer; material fixes require renewed independent review.
- Sensitive or destructive work remains explicitly owner-controlled.

## Context and evidence

Current behavior, reproduction, relevant files, architecture, metrics, incidents, or constraints.

## Scope

### Included

- Exact behavior and components to change.

### Explicit non-goals

- Adjacent work that must not be included.

## Change impact

- Sensitive assets and trust boundaries affected:
- Authentication, authorization, cryptography, secrets, or personal/financial data impact:
- Public API, schema, migration, infrastructure, deployment, IAM, or networking impact:
- Destructive or irreversible operations:
- Required owner checkpoints:

Risk labels are not used. The purpose of this section is to describe actual impact and controls, not classify the issue.

## Linear execution gate

Complete for actionable Linear work:

- [ ] Exact canonical Linear project/issue and target repository, branch, environment verified.
- [ ] Issue is Ready, human assignee confirmed, Delegate empty.
- [ ] No execution-trigger labels, automatic delegation or duplicate implementation lane.
- [ ] Task Contract, acceptance criteria, explicit non-goals and verification plan are complete.
- [ ] Explicit owner selection and human pickup in Cursor or explicit Manus pickup (or separately explicitly assigned Codex work).

Ready alone does not authorize implementation. Mismatch or missing required evidence = BLOCKED.

## Acceptance criteria

1. Observable criterion with an objective pass/fail condition.
2. Failure-path and authorization criterion.
3. Compatibility and operational criterion.

## Architecture and interfaces

- Affected modules and allowed dependency directions.
- Public/internal API changes.
- Data ownership and consistency.
- External integrations.

## Security requirements

- Authentication and authorization behavior.
- Input limits and validation.
- Sensitive data and logging rules.
- Credential and permission requirements.
- Abuse and resource-exhaustion controls.

## Data and migration

- Schema or data changes.
- Forward migration.
- Backward compatibility period.
- Rollback/recovery and backup evidence.

## Verification plan

- Unit tests:
- Integration/contract tests:
- Security checks:
- Manual validation:
- Required commands:
- Independent review scope and assigned reviewer:
- Executor response to findings:

## Observability and operations

- Logs, metrics, traces, and alerts.
- Deployment sequencing.
- Feature flag or staged rollout.
- Failure handling and runbook impact.

## Agent permissions

- Allowed commands and external services.
- Explicitly forbidden actions.
- Human checkpoints.
- Secret, repository-setting, merge, deployment, and production boundaries.

## Residual concerns and decision

- Known concern:
- Compensating control:
- Owner:
- Expiration/review date:

## Owner decision

- Owner:
- Decision date:
- Assignment / merge decision:
