# ADR-0002: Existing Buildstow desktop app is the desktop client

- Status: owner decision accepted 26 Dec 2026 (client and two repositories); contract mechanics proposed, pending PR review
- Date: 2026-12-26
- Owners: repository owner
- Related task/specification: [v4 design](../../superpowers/specs/2026-12-17-cloud-agent-platform-design.md), T21, T22 (PET-611)
- Supersedes: none; refines ADR 0001 and requirement R03

## Context

The v4 design plans a new Tauri 2 + React desktop client in `apps/desktop`. The owner already develops a Tauri 2 + React desktop app with a local pull-request inbox, code review, local agents, terminal and code scans. It is being renamed to Buildstow and lives in a separate private repository. Two desktop apps under one name would duplicate work.

## Decision drivers

- One desktop product and one place for local and cloud agent sessions.
- The desktop app stays fully usable without an account and without the cloud.
- Different visibility, release cadence, credentials and CI for a signed desktop app and a hosted service.
- Users update the desktop app themselves, so API compatibility is needed regardless of repository layout.

## Options considered

### Option A: existing app is the client, two repositories, shared versioned API contract (selected)

No second app. Contract changes need a release here and an update there.

### Option B: new client in `apps/desktop`

Atomic contract changes, but a second desktop app to build, sign and maintain.

### Option C: merge both projects into one repository

Atomic changes, but mixes visibility, credentials and release processes while there is little shared code: the desktop network layer is Rust, this backend is TypeScript.

## Decision

Option A.

- `apps/desktop` is not created here. T22 becomes cloud support in the existing desktop app, tracked by the same task.
- This repository owns the API contract and publishes it as a versioned OpenAPI document including the event schemas.
- The desktop app pins one contract version, generates its Rust types from it and tests against it. `packages/client` remains for mobile.
- The API supports the current and the previous contract version. A breaking change needs a new version.
- `apps/mobile` is unaffected.

## Consequences

### Positive

- Signing, updater, diff view and approval UI are extended instead of built twice.

### Negative and trade-offs

- A feature touching both sides needs two PRs; the contract change ships first and is additive.
- The desktop app also supports Bitbucket Cloud, this platform only GitHub (R06). Cloud actions are not offered for Bitbucket repositories.
- ADR 0001 excludes the prior Paradev-based IDE. This app is a different codebase and that exclusion is unchanged.

## Security and privacy impact

Only the Rust process calls the API. The webview never receives a token. Sign-in uses the system browser with PKCE; tokens are stored in the OS credential store. Provider keys are sent once and not cached. Local terminal and local agents in the desktop app are outside this platform's trust boundary; no public cloud terminal is added.

## Operational impact

Desktop releases follow their own process. The service must observe which contract versions are in use before removing one.

## Validation and review trigger

`desktop_detached_job` acceptance of T22 passes in the desktop repository against a staging API. Reconsider when most cloud changes require a simultaneous desktop change or substantial shared code appears.
