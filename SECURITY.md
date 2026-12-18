# Security Policy

This file provides repository context for security reviewers and coding agents. It is not a substitute for a
product-specific threat model. In addition to the product-specific [threat model](docs/security/05-security-threat-model.md), use the conservative defaults below: treat externally supplied data as attacker-controlled and treat all reachable application surfaces,
CI workflows, deployment configuration, credentials, and data stores as in scope.

## System and scope

Buildstow targets multi-tenant cloud execution of untrusted coding agents. This is a design baseline, not a deployed service. A sandbox belongs to exactly one session at a time; control plane, tenant data, keys and effect broker remain outside the untrusted runner. No public terminal, cross-session reuse, unrestricted outbound network, or direct cloud privileges. OAuth/PKCE, BYOK, tenant authorization, revocation, and approval effects must meet the product threat model and release gates.

Before production use, document here:

- the product purpose and operational owner;
- internet-facing and internal entry points;
- data classifications and regulated/sensitive data;
- authentication and authorization model;
- external dependencies and trust relationships;
- deployment environments, persistence, backups, and recovery objectives.

Covered by default:

- application source, tests, build and package configuration;
- authentication, authorization, validation, serialization, persistence, and business rules;
- GitHub Actions and release/deployment configuration;
- infrastructure-as-code and container configuration;
- third-party integrations, webhooks, scheduled jobs, and background workers;
- dependency and supply-chain risks reachable in the deployed or build-time system.

## Threat model and trust boundaries

Assume an attacker may control:

- HTTP, WebSocket, CLI, message, webhook, file-upload, and form input;
- URL parameters, headers, cookies, tokens, filenames, archive contents, and serialized data;
- data returned by third-party services;
- issue, PR, commit, generated-code, and documentation content processed by agents;
- dependency metadata and artifacts from public registries;
- code from forks and untrusted branches.

Trust must be established explicitly at each boundary. Network location, frontend validation, obscurity, generated
code, an AI review, or passing tests are not proof of authorization or safety.

Important assets include credentials, personal data, financial/business data, tenant data, source code, CI tokens,
release artifacts, backups, audit records, service availability, and integrity of business operations.

## Security invariants

The following properties must hold unless an accepted ADR documents a stronger or equivalent control:

1. **Authorization before access or mutation.** Every protected read and state change checks the authenticated
   principal, resource, tenant, and operation on the trusted side of the boundary.
2. **Tenant and user isolation.** Identifiers supplied by a caller never grant access by themselves.
3. **Validated boundaries.** Untrusted data is parsed with explicit schemas, size/complexity limits, and fail-closed
   behavior before reaching domain logic.
4. **Safe persistence.** Queries are parameterized; mass-assignment and object-level authorization are prevented;
   migrations are reviewed, reversible where practical, and backed up before destructive execution.
5. **Output and interpreter safety.** Data is contextually encoded; shell, template, path, query, and code execution
   do not concatenate attacker-controlled input.
6. **Outbound request safety.** Server-side requests restrict protocols, destinations, redirects, credentials,
   response sizes, and timeouts to prevent SSRF and resource exhaustion.
7. **Secret safety.** Secrets are never stored in Git, logs, generated artifacts, fixtures, screenshots, or prompts;
   credentials are least-privileged, scoped, rotated, and separated by environment.
8. **Cryptographic safety.** Use maintained platform primitives and approved libraries; do not design custom crypto.
9. **Safe failure.** Security checks fail closed. Errors do not expose secrets, internal paths, tokens, stack traces,
   or sensitive records to untrusted callers.
10. **Auditable operations.** Security-relevant changes and privileged actions produce useful, tamper-resistant events
    without recording sensitive payloads.
11. **Dependency integrity.** Lockfiles are committed; dependency additions are reviewed; known reachable high/critical
    vulnerabilities block release unless an explicit time-bounded risk acceptance exists.
12. **CI isolation.** Untrusted PR code runs without secrets, write permissions, deployment credentials, or self-hosted
    runners. Privileged release workflows never execute code from untrusted refs.
13. **Human control.** Agents cannot merge, deploy, publish, change permissions, or perform production mutations.

## Reportable findings and severity context

A finding is reportable when it demonstrates a realistic path to violating an invariant in a supported or deployed
configuration. Assess severity using reachability, required privileges, exploit preconditions, affected data or
operations, blast radius, detectability, and available compensating controls.

Treat the following as high-priority review areas:

- authentication or authorization bypass;
- cross-user or cross-tenant access;
- secret exposure or credential misuse;
- remote code execution, injection, unsafe deserialization, SSRF, or arbitrary file access;
- destructive or unauthorized state changes;
- CI/release workflow privilege escalation or supply-chain compromise;
- exposure of sensitive personal, financial, or business data;
- unbounded resource consumption reachable by an untrusted actor.

Tests, frontend restrictions, undocumented network controls, or an AI review are not sufficient compensating controls
unless verified in the deployed architecture.

## Out of scope, exclusions, and accepted risk

No vulnerability class is excluded by default. Add exclusions only after owner approval, with:

- exact component and environment;
- business rationale;
- evidence that the path is unreachable or impact is bounded;
- compensating controls;
- owner and expiration/review date.

Do not suppress findings based solely on "internal-only", "requires authentication", "unlikely", or "test code"
without confirming the real exposure and impact.

## Known limitations and compensating controls

Before production use, list known security gaps, legacy constraints, unavailable platform controls, and accepted risks.
Every entry must include an owner, mitigation, and review date. Absence from this section is not approval to ignore a
finding.

Default template limitations:

- Product boundaries and proposed data classifications are documented; isolation, actual IAM/network policy, supplier terms and data retention remain unverified until G0–G5.
- Repository rulesets and external security integrations cannot be enforced by repository files alone.
- Baseline secret-pattern checks are defense-in-depth, not a replacement for a dedicated secret-scanning service.
- Optional SAST and quality services require repository-specific configuration and credentials.

## Vulnerability reporting

Use GitHub private vulnerability reporting when enabled. Otherwise contact the repository owner through an established
private channel. Do not disclose suspected vulnerabilities in public issues or include real secrets, production data,
or unnecessary exploit detail in reports.
