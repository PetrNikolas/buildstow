> **SUPERSEDED.** Historical. Current specification:
> `docs/superpowers/specs/2026-08-12-codex-implementation-and-template-repair-design.md`.

# Jules Linear Execution and Codex Review Template Design

## Decision

The template defines two execution lanes:

1. Linear issues explicitly selected by Nikolas are implemented by Jules. Codex performs review only, and Jules owns fixes from that review.
2. Development intentionally performed outside Linear is executed locally by Nikolas with Antigravity. Codex performs review only, and the local implementer owns fixes.

Nikolas remains the sole decision-maker for merge, deployment, secrets, permissions, repository settings, and production actions.

Risk labels and `/approve <sha>` comments are not part of the workflow. The owner assignment and final manual merge decision are authoritative.

## Problem

The previous template mixed implementation roles and added metadata-heavy governance: risk labels, plan-approval labels, and explicit approval comments. This duplicated the owner's real decision process, created maintenance overhead, and could block delivery without improving safety.

The template still needs a reusable, safe way to create Jules GitHub issues from ready Linear tasks while preserving deterministic checks, review separation, least privilege, and manual merge.

## Approaches considered

### Keep automated risk and approval gates

This provides machine-readable classification but duplicates owner judgment, requires continuous label hygiene, and creates a custom approval ceremony. Rejected because Nikolas assigns and merges all work personally.

### Remove governance checks entirely

This is simplest but loses a useful compatibility status summarizing draft and CI readiness. Rejected for repositories that already reference `AI Governance / Human Approval` in rules or dashboards.

### Owner-selected routing plus CI-readiness status — selected

Use `automation:ready` and exactly one repository label to express that Nikolas selected a Linear issue for Jules. Keep Task Contract validation, deterministic CI, Codex review, ordered backlinks, and manual merge. Retain the existing status context only as CI-readiness evidence; it never approves or merges.

## Architecture

The dependency-free Node bridge validates a Linear issue, deduplicates on a stable Linear UUID marker, creates a GitHub issue with repository-scoped credentials, writes a backlink to Linear, and adds `jules` only as the last write in explicit `dispatch` mode.

The workflow exposes three manual modes:

- `dry-run`: no writes;
- `create`: create/reconcile and backlink, without Jules dispatch;
- `dispatch`: add `jules` after successful linking.

Scheduled execution remains separately gated by `LINEAR_JULES_ENABLED`; automatic dispatch additionally requires `LINEAR_JULES_AUTO_DISPATCH`.

## Linear Task Contract

Eligible issues require:

- `automation:ready`;
- exactly one matching `repo:*` label;
- `Goal`, `Acceptance criteria`, `Out of scope`, and `Verification` headings.

Risk labels, `approval:plan-approved`, `route:jules`, and `agent:jules` are not required. Sensitive or destructive work still requires an owner-approved design, rollback evidence, and explicitly controlled execution based on actual impact.

## Provenance and ownership

GitHub issues created from Linear use `source:linear` and `executor:jules`. Their body records `Executor: Jules` and `Reviewer: Codex`. The bridge does not emit `risk:*` metadata.

The PR template records source, executor, reviewer, and review-fix owner separately. Codex never creates implementation commits or applies its own findings. Review fixes return to the originating executor.

## Merge governance

The repository owner reviews the current diff, deterministic CI, review findings, security and operational impact, and rollback path. The actual manual merge action is the approval.

No `/approve <sha>` comment is required. A successful `AI Governance / Human Approval` status, where retained for compatibility, means only that the PR is not a draft and required CI is green.

## Error handling

All bridge validation is fail-closed. Missing readiness, wrong or conflicting repository mapping, incomplete contracts, failed backlinks, and duplicate markers are rejected. A failed Linear backlink prevents `linear:linked` and `jules`.

## Testing

Node tests cover readiness, repository mapping, Task Contract headings, tolerance of legacy risk metadata, absence of generated risk metadata, provenance, dry-run, creation, ordered dispatch, and backlink failure.

Template governance runs the Node tests, verifies the bridge workflow remains `.disabled` until explicit repository-specific onboarding, and prevents risk-label or approval-comment gates from returning.

## Rollout

The template PR only ships the disabled starter. Each derived repository activates it in a separate owner-reviewed PR, runs a harmless documentation-only pilot through `dry-run`, `create`, and `dispatch`, verifies Jules PR creation and Codex review ownership, then separately decides whether to enable scheduling and automatic dispatch.

## Non-goals

- Custom orchestrator, webhook, database, or queue.
- Codex implementation work.
- Automatic fallback from Jules to another executor.
- Automatic merge or deployment.
- Secret or repository-setting creation from the template PR.
- Automated safety decisions based on labels.
