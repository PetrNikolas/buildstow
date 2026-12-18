# Buildstow — Cloud Agent Execution Platform

**Production architecture v4.0 — 18 Dec 2026 | Design baseline proposed; not deployed**

Buildstow runs independent cloud coding sessions that continue after native desktop and mobile clients disconnect. Multi-tenant personal/company workspaces, BYOK, exclusive sandbox per session, durable approvals and reconnect are first-class requirements. Provider compatibility and commercial entitlement are gated, not assumed.

## Architecture overview

![Buildstow production architecture v4: native clients, trusted control plane, isolated per-session sandboxes and policy-gated provider access](docs/architecture/diagrams/buildstow-v4.svg)

[Open full-size diagram](docs/architecture/diagrams/buildstow-v4.svg) · [Editable Graphviz source](docs/architecture/diagrams/buildstow-v4.dot). Proposed target; G0–G5 remain open.

## Start here

1. [Product requirements](docs/product/01-product-requirements.md)
2. [Canonical architecture design v4.0](docs/superpowers/specs/2026-12-17-cloud-agent-platform-design.md)
3. [Sandbox architecture and alternatives](docs/architecture/02-sandbox.md)
4. [Agent adapters, BYOK, LiteLLM](docs/architecture/03-agent-providers-gateway.md)
5. [Domain, API and lifecycle](docs/architecture/04-domain-api-lifecycle.md)
6. [Security and tenancy](docs/security/05-security-threat-model.md)
7. [Production deployment and SRE](docs/operations/06-production-sre.md)
8. [Cost model, limits and capacity](docs/operations/07-cost-capacity.md)
9. [Quality, test and release gates](docs/delivery/08-test-release-gates.md)
10. [Implementation plan](docs/superpowers/plans/2026-12-17-cloud-agent-platform-implementation.md)
11. [Linear backlog and ID mapping](docs/delivery/09-linear-backlog.md) and [machine-readable task contract](docs/delivery/linear-backlog.json)
12. [GitHub/Linear delivery workflow](docs/delivery/10-github-linear-handoff.md)
13. [Research evidence and ADR register](docs/research/11-evidence-adrs.md)

## Status and scope

Production target: multi-tenant native-client coding agent execution, BYOK, per-session sandbox, durable async work and audit. Cloud backend only; no web product UI. Codex, Claude Code, Google Antigravity/Gemini and Mistral Vibe are the required runtimes, subject to supplier approval and validation. OpenCode and Cline excluded. LiteLLM is an optional compatible private inference route, not a universal agent adapter. No own model hosting requirement; external customer endpoints optional subject to policy.

The current repository contains engineering governance and the v4 product design, **not a deployable application**. No API, mobile/desktop binary, sandbox, cloud infrastructure, customer onboarding or runtime integration has been implemented. G0 evaluates Fargate and VM-grade OSS alternatives before infrastructure approval; G5 gates commercial launch. There is no free runtime guarantee.

Owner selected this product direction on 18 Dec 2026. It supersedes the former Paradev-based IDE/Spaces and agent-mesh roadmap. [Product direction ADR](docs/architecture/adr/0001-product-baseline.md). Prior project work remains archived; do not activate it.

## Engineering and delivery

- [AGENTS.md](AGENTS.md), [SECURITY.md](SECURITY.md) and [CONTRIBUTING.md](CONTRIBUTING.md) remain authoritative for repository-wide safety, verification and review.
- Linear project **P-PET-16** is authoritative for planned work and status; [ID mapping](docs/delivery/09-linear-backlog.md). GitHub is authoritative for versioned specs, code, PRs and CI. The mapping is a static handoff record, never a second task tracker.
- All new work requires human pickup, verified Ready task and explicit authorization. Cursor is primary; Manus explicitly selected only; Codex independent reviewer/read-only by default. No automated issue-to-agent dispatch or automatic merge/deploy. Independent review remains required where appropriate.
- Existing npm/Node template CI remains in place. T01 will define the application monorepo and committed package-lock.json; no package installation or deployment is part of this docs baseline.
- Existing docs-only checks: `bash scripts/validate-template.sh`, `node --test scripts/*.node-test.mjs`, `bash scripts/check-secrets.sh`. Application tests and native/infra builds become applicable only once implementation exists.
- Optional scanner workflows remain disabled until separately approved. No product license selected by this handoff.

See [architecture guidelines](docs/architecture/README.md), [task contract](docs/development/task-contract.md), [dependency policy](docs/development/dependency-policy.md), and [release process](docs/development/release-process.md).
