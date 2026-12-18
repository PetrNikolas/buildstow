# Agent Development Workflow

The repository contract is role-based, but the maintainer's default execution ownership is explicit. Tool substitutions
must preserve separation between implementation, review, owner decision, and privileged actions.

## Default execution lanes

### Actionable Linear lane

```text
Linear issue selected by Nikolas → verified Ready task and human pickup in Cursor
→ isolated implementation and tests → GitHub PR → deterministic CI
→ risk-appropriate independent review → originating executor fixes
→ Nikolas manual merge decision
```

Verify the exact Linear project, repository, branch and environment, Ready status, human assignee, empty Delegate, complete Task Contract, acceptance criteria and verification plan. Owner selection and explicit human pickup are required. No execution-trigger labels, automatic coding-agent delegation, issue mirroring or dispatch. A mismatch or missing required evidence is BLOCKED. Ready alone does not authorize implementation.

Cursor is the primary human-guided implementer. Manus is a secondary human-guided cloud-first implementer only on explicit owner pickup. The human assignee remains accountable. Do not start a parallel executor lane.

### Local development lane

```text
Approved GitHub/local Task Contract → Nikolas with Cursor or explicit Manus pickup
→ GitHub PR → deterministic CI → independent review as required
→ originating executor fixes → Nikolas manual merge decision
```

Use a GitHub issue, local Task Contract or approved repository specification for intentionally local work; do not duplicate it in Linear just to invoke an agent.

### Explicit Codex lane

```text
Task explicitly assigned by Nikolas → Codex implementation → GitHub PR → deterministic CI
→ different agent or human review → Codex fixes → renewed independent review after material fixes
→ Nikolas manual merge decision
```

Codex is Principal Architect and independent reviewer, read-only by default. Codex may implement only work explicitly assigned by Nikolas; never take over another executor's task or infer ownership from a review request.

### Implementation and independent review separation

The implementer and final independent reviewer must be separate roles. Every material implementer must be disclosed. Codex may review when it did not materially implement; Codex-authored work requires a different suitable agent or human. Low-risk work does not require Codex specifically. Required independent review remains pending when no suitable independent reviewer is available.

The originating executor fixes review findings. After material fixes, rerun affected deterministic checks and review the exact updated head SHA. Self-inspection and deterministic verification are not independent review. Reviewer unavailability does not authorize self-review, weaker checks, automatic merge, deployment, or another privileged action.

## Roles

### Specifier

Turns a request into a bounded outcome, acceptance criteria, explicit non-goals, repository mapping, execution source,
change-impact notes, and verification plan. Use Kiro's spec workflow when formal EARS-style requirements materially reduce
ambiguity; do not use it for trivial work.

### Executor

Produces the smallest maintainable change, tests, and evidence within approved scope.

- Cursor is the primary human-guided executor for selected Linear or local work.
- Manus is secondary and executes only on explicit owner pickup.
- Codex is read-only by default; Codex is the executor only for work explicitly assigned by Nikolas.
- Sensitive or destructive work remains explicitly owner-controlled even when documented in Linear.

### Independent verifier

Reviews the approved specification, final diff, tests, security impact, and operational consequences. Codex is the default
verifier when Codex did not materially implement the change. Codex-authored work requires another suitable agent or human.
Additional security review may be required based on the affected trust boundary, not on a label.

### PR semantic reviewer

Checks correctness, missed edge cases, scope drift, security impact, compatibility, test coverage, and unnecessary
complexity after deterministic checks. Use Codex as semantic reviewer when Codex did not materially implement; otherwise
use another suitable agent or human. Do not run multiple paid AI reviewers for the same defect category without a concrete
reason.

### Human owner

Selects work, approves sensitive scope, resolves trade-offs, accepts residual concerns, reviews final evidence, and controls
merge, release, deployment, credentials, permissions, repository settings, billing, and production actions.

## Task source and provenance

Every non-trivial PR records:

- source: `linear`, `github`, or `local`;
- executor: `cursor`, `manus`, `codex`, or `human`, plus every material co-implementer;
- reviewer: different from every material implementer; normally `codex` when Codex did not implement;
- review-fix owner: the originating executor;
- approved task/specification and verification evidence.

Link the selected Linear issue directly in PR provenance. No mirrored issue queue, execution-trigger labels or automatic agent dispatch.

## Tool decision rules

### Small local changes

Use Cursor or a direct editor with Nikolas. Run affected deterministic checks. Do not create a Linear issue merely to
invoke an asynchronous agent when the task is being completed locally.

### Normal Linear work

Verify the Ready issue and task gate, obtain human pickup in Cursor (Manus only on explicit instruction), run deterministic checks, independent review as required, executor fixes and Nikolas's manual merge decision.

### Local repository work

Use Nikolas with Cursor or explicit Manus pickup; keep the approved Task Contract in a GitHub issue or repository specification, with no duplicate Linear issue.

### Explicit Codex work

Use Codex only after Nikolas explicitly assigns the task. Run deterministic CI, obtain final review from a different agent
or human, return findings to Codex, and request renewed independent review after material fixes.

### Specification-heavy work

Use Kiro for formal requirement/design/task decomposition when the cost of ambiguity is high. The approved spec becomes the
functional source of truth; `AGENTS.md` and `SECURITY.md` remain the governance source of truth. Specification-heavy work
still follows the Linear/Cursor, local/Cursor, or explicit Codex lane selected before implementation.

## Impact-based controls

Risk labels are not required. Apply controls based on the actual change:

- Routine scoped work: executor → relevant deterministic checks → assigned independent final review → owner merge decision.
- Authentication, secrets, sensitive data, public APIs, schemas, infrastructure, workflows, deployment, IAM, or major
  dependency changes: approved Task Contract → executor → independent verification and relevant security gates → owner
  merge decision.
- Destructive or irreversible production work: approved design and rollback plan → human-controlled execution →
  independent security review → manual deployment approval.

Ready is a planning status, not an execution trigger or permission for implementation, automatic merge, deployment, secret access, or destructive operations. Human pickup and verified task authorization are required.

## Human-in-the-loop boundaries

Explicit owner control is mandatory for dependency additions, major upgrades, schema/data changes, public API changes,
authentication/authorization, GitHub Actions, infrastructure, credentials, external data transfer, workflow enablement,
repository settings, merge, release, deployment, and production mutation.

No separate approval comment is required. The merge action itself, performed by Nikolas after reviewing current evidence,
is the authoritative approval.

## Preventing review waste

- Do not run paid review on draft PRs unless the review is explicitly needed to unblock design.
- Skip generated files, lockfiles where appropriate, and dependency-bot PRs in paid semantic review.
- Run the assigned independent reviewer when the PR is ready and again after material fixes.
- Set monthly, per-review, and per-PR cost caps where available.
- Do not make multiple AI reviewers blocking for the same category of defect.
- Do not let reviewer unavailability silently bypass human review or deterministic checks.
