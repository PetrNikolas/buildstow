# Security, quality, and review integrations

Use tools with non-overlapping ownership. Enabling every scanner and reviewer as a blocking check creates noise,
latency, ambiguous authority, and unnecessary cost.

## Canonical responsibility split

| Capability | Primary tool | Policy |
|---|---|---|
| Reliability, maintainability, duplication, and coverage | SonarQube Cloud | Disabled until project onboarding; Quality Gate owns this category |
| Dependency, IaC, and container vulnerabilities | Snyk | Disabled until project onboarding; high/critical threshold |
| Common secret patterns | `scripts/check-secrets.sh` | Baseline defense-in-depth, not a full history scanner |
| Semantic PR review | Codex, another suitable agent, or a human | Final reviewer must be independent from every material implementer |

## Explicit exclusions

- No CodeQL workflow is included.
- Snyk Code remains disabled by default.
- Sonar dependency analysis must not become a second blocking SCA authority when Snyk owns dependencies.
- AI reviewers do not replace deterministic scanners, tests, or human approval.
- Two tools must not independently block the same finding category without a written justification and a clear
  conflict-resolution owner.

## Blocking policy

A check becomes required only after:

1. the relevant project/account is onboarded;
2. required secrets and variables exist for all protected PR types;
3. at least one representative pull request run succeeds;
4. trusted, fork, and automation-created PR behavior is understood;
5. false-positive and quota behavior is reviewed;
6. an owner and remediation SLA are documented.

Recommended baseline required checks:

- `validate`
- `node-quality`
- `baseline`

`sonarqube` and `snyk` are repository-specific checks, not unconditional template defaults.

## Semantic review

Use Codex as the default independent semantic reviewer when it did not materially implement the change. If Codex was an
implementer, use a different suitable agent or a human. Self-review is useful during implementation but does not count as
independent final evidence. Material review fixes invalidate the previous review until the independent reviewer checks the
updated diff. External SaaS semantic-review bots are not part of the template default.
