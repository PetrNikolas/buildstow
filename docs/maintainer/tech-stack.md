# Maintainer Development Stack

_Execution governance updated: 13 December 2026; pricing and subscriptions require live verification_

This document describes Nikolas's personal operating model. It is not a repository-wide agent instruction and must not
be treated as a required dependency for contributors or CI.

## Active defaults

| Tool | Use when | Do not use when |
|---|---|---|
| Cursor | Primary human-guided implementation | Work already assigned elsewhere or scope is not authorized |
| Manus | Secondary cloud-first implementation only on explicit human pickup; scoped OSS research | Automatic delegation, overlapping implementation or privileged actions |
| Codex | Principal Architect and independent PR reviewer, read-only by default; explicitly assigned implementation only | Independent review of own work, inferred execution ownership, privileged actions |
| VS Code + GitHub Copilot | On-demand editing and human-guided assistance | Parallel executor lane |
| Warp | Terminal host for local CLI workflows when useful | No benefit over reproducible scripts |

## Specialized tools

Use Kiro for formal requirements when ambiguity warrants it. Kilo Code is an optional BYOK experiment only with explicit API budgets and data-handling review. Devin is not a default executor or assumed subscription; reconsider only through a bounded pilot, explicit cost ceiling and comparison against the current Cursor/Manus workflow. Evaluate other coding tools only with bounded scope, data-handling and cost limits; no new paid platform without evidence.

## Execution lanes

### Actionable Linear work

```text
Verified Linear Ready issue → explicit human pickup in Cursor → GitHub PR → deterministic CI
→ independent review according to risk → originating executor fixes → Nikolas manual merge decision
```

Verify the exact Linear project, repository, branch and environment, Ready status, human assignee, empty Delegate, complete Task Contract, acceptance criteria and verification plan. Owner selection and explicit human pickup are required. No execution-trigger labels, automatic coding-agent delegation, issue mirroring or dispatch. A mismatch or missing required evidence is BLOCKED. Ready alone does not authorize implementation.

Manus is secondary only after explicit pickup.

### Local development

Approved GitHub/local Task Contract → Nikolas with Cursor or explicit Manus pickup. Avoid duplicate Linear backlog.

### Explicit Codex work

Codex may implement only when explicitly assigned by Nikolas. No parallel executor lane; another agent or human reviews Codex-authored work.

### Review ownership

The final independent reviewer must differ from every material implementer. Findings return to the originating executor. Material fixes require re-verification of the changed head SHA. Record reviewer unavailability; required independent review remains pending unless a suitable independent human or agent can review.

## Recommended delivery pipeline

- Routine scoped work: selected executor → relevant checks → assigned independent final review → owner merge decision. Low-risk work need not wait for Codex specifically.
- Sensitive work: approved Task Contract → selected executor → independent verification and relevant security gates → owner merge decision.
- Destructive or irreversible production work: approved design and rollback plan → human-controlled implementation → independent security review → manual production approval.

Do not dispatch agents from issue labels or mirrored issue creation. Ready is planning status, not permission.

## GitHub review, security, and quality

| Tool | Primary responsibility | Policy |
|---|---|---|
| GitHub security alerts | Vulnerability alerts and optional security updates | Repository setting; keep human review and CI for every dependency update |
| SonarQube Cloud | Bugs, maintainability, duplication, and coverage | Disabled by default; one quality authority, baseline first |
| Snyk | Dependency, IaC, and container vulnerability scanning | Selective onboarding due project and test quotas; Snyk Code disabled |
| Codex | Explicitly assigned implementation or independent semantic review | Never independently reviews its own implementation; rerun external review after material fixes |

Do not automatically run multiple semantic reviewers on every push. Do not make Sonar and Snyk duplicate dependency
ownership.

## Architecture and hosting

- TypeScript/Node.js is the primary stack.
- Python or Kotlin is selected only when a concrete component benefits from it.
- Modular monolith is the default; separately deployable services require measured justification.
- GitHub Actions is the default CI/CD orchestrator.
- Repository-local automation is preferred over a custom central orchestrator when it meets the requirement safely.
- Render remains a generic option for suitable applications; Buildstow's proposed AWS EU/Fargate design has dedicated session isolation requirements. G0 validates the driver, region, licensing and budget before infrastructure is selected.
- Managed persistence is preferred over self-hosting when the cost and reliability trade-off is favorable.
- Production databases require independent exports, backups, and periodic restoration tests.

## Cost model

Track fixed subscriptions separately from usage-priced tools. Do not calculate a single misleading total that omits
Copilot, BYOK tokens, code-review usage, hosting, storage, databases, security quotas, or overages.

### Fixed subscriptions to track

| Subscription | Current reference |
|---|---|
| ChatGPT Plus | Existing subscription; verify current account price |
| Cursor / Manus | Verify actual current plan, limits and usage before any cost decision |
| GitHub Copilot | Free, Pro, Pro+, or Max depending on the actual selected plan |

Devin Pro is not a current default subscription. A future purchase requires a documented value/cost comparison and a hard
monthly limit.

### Variable and capped usage

- Codex review usage and plan limits.
- Kilo Code BYOK model and API usage.
- Render compute, database, storage, network, and backup usage.
- Cursor and Manus plan limits and any usage-based overages.
- Optional SonarQube Cloud or Snyk paid tiers.

For every variable tool, define a monthly hard limit, per-task or per-review cap where available, and an alert threshold.
Disable automatic overages unless continued execution is more valuable than predictable cost.

## Current operational checks

- Verify canonical Linear project/repo mapping, human assignee, empty Delegate, no execution triggers and explicit pickup before implementation.
- Measure independent review precision, latency, quotas and cost; retain an appropriate independent human fallback for service limits.
- Keep one accountable executor and record provenance in PRs.
- Pilot SonarQube Cloud and Snyk separately and record actual PR behavior, quotas and useful findings.
- Configure database export and restoration testing before the first production database.
- Choose monorepo or polyrepo from actual ownership and deployment boundaries.
- The actual manual merge by Nikolas is approval; no separate approval comment is required.

## Pricing and product references

Pricing and quotas change. Verify before renewal or workflow changes:

- GitHub Copilot plans: https://github.com/features/copilot/plans
- Google AI plans: https://one.google.com/about/plans
- Devin self-serve plans, only if reconsidered: https://docs.devin.ai/admin/billing/self-serve
- SonarQube Cloud plans: https://docs.sonarsource.com/sonarqube-cloud/administering-sonarcloud/managing-subscription/subscription-plans
- Snyk plans: https://snyk.io/plans/
- Node.js release status: https://nodejs.org/en/about/previous-releases
