> **SUPERSEDED.** Historical. Current specification:
> `docs/superpowers/specs/2026-08-12-codex-implementation-and-template-repair-design.md`.

# Jules Linear Execution and Codex Review Template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align the reusable repository template with owner-selected Linear execution by Jules, Codex reviewer-only behavior,
and local Antigravity development while shipping a disabled, tested Linear → Jules starter.

**Architecture:** A dependency-free Node bridge owns Linear readiness, repository mapping, Task Contract validation, and
GitHub issue reconciliation. A GitHub Actions workflow is stored with a `.disabled` suffix and requires repository-specific
mapping, secrets, pilot evidence, and explicit owner enablement. Repository policy records executor, reviewer, and fix
ownership while keeping merge and deployment manual.

**Tech Stack:** Markdown policy files, Node.js built-in `fetch`, `node:test`, Linear GraphQL API, GitHub REST API, GitHub
Actions, Bash repository validation.

## Global Constraints

- Do not merge, deploy, create secrets, change repository settings, or dispatch Jules from the template PR.
- Keep the workflow `.disabled` in this template repository.
- Use only the repository-scoped `GITHUB_TOKEN`; no cross-repository token.
- Dispatchable Linear issues require `automation:ready`, exact repository mapping, and Task Contract headings.
- Risk labels, `approval:plan-approved`, executor-routing labels, and `/approve <sha>` comments are not required.
- Codex is reviewer-only and never applies its own review findings.
- All external writes happen only after validation; `jules` is the final write.
- Required CI is evidence; Nikolas's manual merge action is the approval.

---

### Task 1: Specify the execution model

**Files:**

- Create: `docs/superpowers/specs/2026-08-06-jules-linear-codex-review-template-design.md`
- Create: `docs/superpowers/plans/2026-08-06-jules-linear-codex-review-template.md`

- [x] Record the two execution lanes and selected disabled-starter approach.
- [x] Define owner-selected Linear eligibility, provenance, write order, and review-fix ownership.
- [x] Define CI-readiness status as non-authoritative for merge.
- [x] Self-review for placeholders, contradictions, scope drift, and ambiguous enablement boundaries.

### Task 2: Implement the bridge with TDD

**Files:**

- Create: `scripts/linear-jules-bridge.node-test.mjs`
- Create: `scripts/linear-jules-bridge.mjs`

**Interfaces:**

- Produces: `validateLinearIssue(issue, expectedRepoLabel)`, `formatGitHubIssueBody(issue)`, and
  `processLinearIssue(issue, options, clients)`.

- [x] Write tests for readiness without risk/approval labels, repository mapping, Task Contract validation, provenance,
  dry-run, create, ordered dispatch, and backlink failure.
- [x] Verify legacy risk/approval labels are tolerated but ignored.
- [x] Verify generated GitHub issues do not contain risk metadata.
- [x] Implement the minimum dependency-free bridge.

### Task 3: Add the disabled workflow and operations guide

**Files:**

- Create: `.github/workflows/linear-jules-bridge.yml.disabled`
- Create: `docs/development/linear-jules-bridge.md`

- [x] Add manual `dry-run`, `create`, and `dispatch` modes.
- [x] Add separately gated scheduled creation and automatic dispatch.
- [x] Keep the file disabled and document activation, pilot, failure handling, review fallback, and rollback.
- [x] Document that owner assignment and manual merge replace risk/approval ceremonies.

### Task 4: Align repository policy and provenance

**Files:**

- Modify: `AGENTS.md`
- Modify: `docs/development/agent-workflow.md`
- Modify: `docs/maintainer/tech-stack.md`
- Modify: `docs/development/task-contract.md`
- Modify: `.github/PULL_REQUEST_TEMPLATE.md`
- Modify: `CONTRIBUTING.md`

- [x] Make Jules the sole executor for actionable Linear issues.
- [x] Make Codex reviewer-only and assign findings back to the originating executor.
- [x] Define local Antigravity work outside the actionable Linear queue.
- [x] Remove mandatory risk classification and `/approve <sha>` comments.
- [x] Preserve impact assessment, security review, rollback, and owner control for sensitive changes.

### Task 5: Integrate template validation and discovery

**Files:**

- Modify: `scripts/validate-template.sh`
- Modify: `README.md`
- Modify: `docs/template-customization-checklist.md`
- Modify: `MANIFEST.md`

- [x] Require the bridge script, test, disabled workflow, and runbook.
- [x] Run the Node tests from repository governance validation.
- [x] Reject an accidentally active workflow that still contains the template onboarding marker.
- [x] Reject reintroduced risk routing, generated risk metadata, PR risk sections, or approval-comment gates.
- [x] Document the optional starter and repository-specific onboarding.
- [x] Keep the manifest aligned with the real tree.

### Task 6: Verify and open the PR

- [ ] Run `node --test scripts/linear-jules-bridge.node-test.mjs` on the final branch.
- [ ] Run `bash scripts/validate-template.sh` on the final branch.
- [ ] Run `bash scripts/check-secrets.sh`.
- [ ] Compare the branch against current `main` and confirm only intended files changed.
- [ ] Update PR evidence and do not merge.
