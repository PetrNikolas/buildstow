# Agentic TypeScript Repository Template

A security-conscious GitHub repository template for TypeScript/Node.js applications and services developed with coding
agents. It supplies governance, delivery workflows, security boundaries, CI baselines, documentation templates, and a
Linear-first human-guided delivery model. It deliberately does not choose an application framework, database, hosting platform,
or distributed architecture.

## Current repository status

This checkout is a **bare repository template, not a deployable application**.

| Present | Not present yet |
|---|---|
| Agent, security, contribution, architecture, testing, and release policies | Product-specific purpose, users, data model, or threat model |
| GitHub Actions governance, CI, and secret-check/security-audit workflows | `src/`, runtime entry point, UI, API, database, or application tests |
| Human-guided Linear task and PR provenance contract | `package.json`, `package-lock.json`, or an application dependency graph |
| Disabled SonarQube Cloud and Snyk workflow templates | License |

Consequently, there is no server to start, browser interface to open, API to call, database to migrate, or artifact to
deploy. The executable behavior in this repository is limited to repository validation scripts, security checks, governance
unit tests, and GitHub Actions orchestration. Application checks become active only after a derived repository adds a Node
package and the required scripts.

## Purpose

The template standardizes the engineering control plane around a future product:

- define a canonical, tool-agnostic contract for coding agents;
- separate implementation, independent review, owner decisions, and privileged operations;
- require deterministic evidence before semantic AI review;
- start future applications as modular monoliths unless measured constraints justify extraction;
- keep dependency, security, architecture, testing, release, and rollback decisions explicit;
- provide low-cost credential-free checks before optional SaaS integrations;
- keep merge, deployment, secrets, permissions, billing, and production mutations under human control.

It is intended to be copied and customized for one concrete TypeScript/Node.js product. It is not a reusable runtime
library and does not provide a central multi-repository orchestrator.

## Delivery and authority model

Linear is canonical for project scope, decisions, planned work, status and assignment. GitHub is authoritative for implementation, technical specifications, ADRs, PRs, CI and release evidence. Each task has one human-accountable implementation lane.

### Actionable Linear work

```text
Linear Ready issue + verified mapping + explicit human pickup → Cursor implementation
→ GitHub PR → deterministic CI → risk-appropriate independent review
→ originating executor fixes → Nikolas manual merge decision
```

Verify the exact Linear project, repository, branch and environment, Ready status, human assignee, empty Delegate, complete Task Contract, acceptance criteria and verification plan. Owner selection and explicit human pickup are required. No execution-trigger labels, automatic coding-agent delegation, issue mirroring or dispatch. A mismatch or missing required evidence is BLOCKED. Ready alone does not authorize implementation.

Manus is a secondary cloud-first implementer on explicit human pickup only.

### Local development

Use an approved GitHub/local Task Contract with Nikolas and Cursor (or explicit Manus pickup). Do not duplicate local work in Linear or start a parallel executor.

### Explicit Codex work

Codex is read-only by default as Principal Architect and independent PR reviewer. Codex implements only after explicit owner assignment and must receive independent review from a different agent or human.

### Human-controlled boundaries

The final independent reviewer must differ from every material implementer. Low-risk work need not wait for Codex; mandatory review and deterministic checks cannot be bypassed. Review the current head SHA again after material changes. Agents must not merge, deploy, publish, change secrets or repository settings, enable workflows, or mutate production. Sensitive or destructive work additionally requires an approved design or Task Contract, independent review, rollback evidence, and owner-controlled execution.

## Architecture model for derived applications

The template prescribes an initial **modular monolith**: one deployable application with explicit internal module
boundaries, documented public interfaces, owned data and invariants, and tests at module boundaries. Domain logic should
remain independent from transports, frameworks, persistence, and vendor SDKs where practical.

A separate service is justified only by a concrete need such as independent scaling, security or compliance isolation,
separate ownership and release cadence, failure isolation with an SLO, a hard runtime constraint, or data-residency/network
boundaries. Material decisions about modules, persistence, public APIs, external services, security properties, deployment,
or irreversible cost are recorded as ADRs under `docs/architecture/adr/`.

This is a policy default only. The current repository has no product modules or runtime architecture.

## How the repository works

### Pull request and `main` validation

Active workflows use read-only repository permissions unless a narrower write permission is explicitly required:

1. `governance.yml` validates mandatory policy files, prohibited workflow patterns, executable shell syntax, governance tests,
   the file manifest, and pinned scanner versions.
2. `ci.yml` detects `package.json`. The bare template skips application checks; a Node project must also contain
   `package-lock.json` and `lint`, `typecheck`, `test`, and `build` scripts before `npm ci` and the full suite run.
3. `security-baseline.yml` scans tracked non-documentation files for several high-confidence secret formats. If a lockfile
   exists, it also runs a blocking high-severity `npm audit`.

GitHub branch rules, Actions policy, secrets, environments, and required checks are repository settings and therefore
cannot be enforced by these files alone. `docs/github-setup.md` describes the manual setup.

### Scheduled checks

The bare template has **no scheduled GitHub Actions workflows**. Routine dependency/security checks run on pull requests and pushes to `main` through `security-baseline.yml`. Downstream application repositories can add a schedule after an explicit product-specific need is established; a retired nightly CI file must not be restored to this template.

The template does not commit a routine dependency-update configuration. GitHub-native vulnerability alerts and optional
security updates remain separately configured repository settings; any update mechanism selected by a derived repository
must remain subject to CI and human merge review.

### Linear integration — human pickup only

The former dispatch bridge is retired. No scheduler, bridge code, mirrored issue queue or agent-trigger label is shipped. See the [retirement note](docs/development/linear-jules-bridge.md). Link Linear issues directly in PRs. Do not enable a legacy dispatch integration in derived repositories.

### Optional security and quality services

| Capability | Tool | Template state |
|---|---|---|
| Reliability, maintainability, duplication, and coverage | SonarQube Cloud | Disabled workflow template; requires project, config, coverage, token, and pilot |
| Dependency, IaC, and container vulnerabilities | Snyk | Disabled workflow template; requires token, variables, quota review, and pilot |
| Common secret formats | `scripts/check-secrets.sh` | Active baseline only; not entropy scanning or Git-history scanning |
| Semantic review | Codex, another suitable agent, or a human | Reviewer must be independent from all material implementers; never substitutes for deterministic evidence |

No CodeQL workflow is included. Snyk Code is intentionally excluded from the default stack, and SonarQube should not
duplicate Snyk's dependency-finding ownership.

## Technology and dependencies

| Area | Current choice |
|---|---|
| Intended product runtime | TypeScript/Node.js |
| Declared Node version | `24.22.3` in `.nvmrc` |
| Repository automation | Bash and native Node.js ESM (`.mjs`) |
| Governance tests | Built-in `node:test`; no test framework dependency |
| CI | GitHub Actions on GitHub-hosted Ubuntu runners |
| Optional Sonar scanner | `5.0.0` pin outside the application dependency graph |
| Optional Snyk CLI | `1.1306.1` pin outside the application dependency graph |
| Package manager for a future Node project | npm with committed `package-lock.json` and `npm ci` |

There are currently no application dependencies, production services, containers, infrastructure-as-code resources,
datastores, public endpoints, or application configuration beyond safe example environment variable names.

## Repository map

| Path | Responsibility |
|---|---|
| `AGENTS.md` | Canonical repository-wide agent and delivery contract |
| `SECURITY.md` | Conservative security invariants, trust-boundary defaults, reporting, and human-control rules |
| `CONTRIBUTING.md` | Branch, commit, PR, review, merge, and definition-of-done workflow |
| `.github/` | CODEOWNERS, PR template, active CI/security workflows, and disabled integrations |
| `docs/architecture/` | Modular-monolith guidance and ADR template |
| `docs/development/` | Agent workflow, Task Contract, tests, dependencies, releases, and retired bridge note |
| `docs/security/` | Security review checklist for trust-boundary changes |
| `docs/integrations/` | SonarQube/Snyk responsibility split and onboarding |
| `docs/superpowers/` | Reviewed design specifications and executable implementation plans |
| `docs/maintainer/tech-stack.md` | Maintainer-specific tools, costs, and decision rules; not a project dependency |
| `scripts/validate-template.sh` | Required files, shell syntax, Node contract, tests, git-tracked manifest, and scanner pins |
| `scripts/template-contract.mjs` | Executable contract for role separation, retired dispatch integration, workflow policy, automation ownership, and active documentation |
| `scripts/check-secrets.sh` | Lightweight high-confidence secret-pattern scan over tracked current files |
| `MANIFEST.md` | Exact non-`.git` template file inventory, checked by governance validation |
| `docs/template-customization-checklist.md` | Production-readiness checklist for repositories derived from this template |

## Using the template

1. Create a repository from this directory and enable the GitHub **Template repository** setting if this checkout is the
   reusable source.
2. Replace generic product descriptions in `README.md`, `AGENTS.md`, and `SECURITY.md` with the real purpose, users,
   externally reachable surfaces, sensitive data, trust boundaries, and operational owner.
3. Choose a license or keep the repository private and explicitly unlicensed.
4. Confirm `.github/CODEOWNERS`, the Node LTS patch in `.nvmrc`, and the required branch rules.
5. Add application code plus `package.json`, `package-lock.json`, `packageManager`, and `dev`, `lint`, `typecheck`, `test`,
   and `build` scripts.
6. Document actual module boundaries and create ADRs for material decisions.
7. Select human-guided Linear/Cursor, local/Cursor, or explicit Codex work; Manus only on explicit pickup. Keep one implementation owner per task and assign a
   final reviewer who did not materially implement it.
8. Onboard SonarQube or Snyk only when each adds a non-overlapping, measured benefit.
9. Configure GitHub rulesets, Actions permissions, secrets, environments, deployment controls, backups, recovery tests,
   and observability outside the repository files.
10. Complete `docs/template-customization-checklist.md` before treating the derived repository as production-ready.

## Local commands

The bare template has no `npm` install, development, build, or application-test command. Its local deterministic checks are:

```bash
node --test scripts/*.node-test.mjs
bash scripts/check-secrets.sh
bash scripts/validate-template.sh
```

After adding an application package, the required commands are:

```bash
npm ci
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

Do not report a check as passing unless it was executed successfully on the current revision.

## Known limitations and current verification state

Intentional limitations that a derived product must resolve:

- There is no application package, source code, runtime entry point, UI/API, database, application test suite, deployment
  configuration, production environment, observability stack, or license.
- GitHub rulesets, required checks, Actions policy, secrets, environments, SonarQube, Snyk,
  hosting, backups, and recovery tests require external repository or platform setup; committed files cannot activate them.
- The secret-pattern script is a narrow baseline, not entropy scanning, Git-history scanning, or a substitute for a
  threat model.
- The legacy dispatch integration is retired; it must not be restored. No external writes or agent dispatch are part of template verification.
- Application CI is intentionally skipped while `package.json` is absent, so the template provides no evidence about a
  future application's lint, types, tests, build, runtime, performance, accessibility, or deployment.

Re-run the documented local checks after every template change and validate all product-specific gates after
customization.

## Sources of truth

Apply repository information in this order:

1. approved task specification or Task Contract for functional scope;
2. the closest nested `AGENTS.md` for component-specific constraints;
3. root `AGENTS.md` for repository-wide agent and delivery rules;
4. `SECURITY.md` for security invariants;
5. package manifests, lockfiles, runtime files, code, tests, workflows, architecture docs, and accepted ADRs for the actual
   implementation.

Do not infer a dependency, service, command, deployment target, or security property from template prose alone. Verify the
derived repository's current code and configuration.
