# Buildstow — Cloud Agent Execution Platform — canonical architecture design v4.0

**Date:** 2026-12-17 Europe/Prague | **Status:** PROPOSED, review-ready | **Owner:** Nikolas | **Project:** Buildstow / P-PET-16 (binding verified 18 Dec 2026).

## 1. Decision
Build the production backend/API for independent, user-initiated cloud coding sessions. One tenant = a personal or company workspace, one session = one exclusively assigned sandbox; run = one execution within a session. Detached from client connection, bounded by server policy. Target stack: AWS EU (Frankfurt candidate), TypeScript/Fastify modular monolith, PostgreSQL, S3, SQS plus transactional outbox, ECS/Fargate trusted API/worker and standalone Fargate task per session, Cognito or equivalent established OIDC (Cognito default recommendation), KMS/Secrets Manager, isolated credential broker/internal LiteLLM gateway only where compatible. Native Tauri desktop + Expo React Native mobile, shared API client. No web interface except authentication callbacks. Use Python adapter process in session for Antigravity SDK when its alpha/compatibility gate passes; no separate public Python service.

This is a full production target, built in release slices, not a throwaway MVP. It replaces the prior personal Codespaces+Ollama design, removes OpenCode and Cline, and makes managed/free hosting a cost validation option rather than architecture. Architecture decisions authored here are proposals; scope dictated by owner is listed in product requirements. No code implemented, no spend authorized. See evidence [research](../../research/11-evidence-adrs.md).

## 2. Approaches

A — managed Fargate per session (recommended primary production path): hardware virtualization boundary per task, OCI x86_64 images and established AWS infra; avoids managing kernel/hypervisor fleets. Ephemeral storage and no memory checkpoint support require explicit persisted session checkpoints; cost includes reserved CPU/RAM while task runs and fixed control plane.

B — self-host OSS E2B infrastructure / Embed, or OpenSandbox on Kubernetes + Kata/Firecracker/microVM: public source, own runtime fleet, possible pause/resume and improved cost at scale. But security, KVM-capable host, updates, capacity, failure domains and storage now operator responsibility. E2B is primary comparative OSS candidate, OpenSandbox second; choose one only when security/lifecycle contracts, licensing, regional model and measured TCO beat baseline. E2B Embed single machine is a lab/customer deployment mechanism, not itself HA SaaS; no unreviewed cluster in production.

C — Modal VM Sandboxes (managed alternative), or managed E2B/Daytona: fast validation and serverless metering, vendor lifecycle/region/policy ceilings and contracts must be verified. Treat them as candidates, not mandatory dependencies. Plain Docker/VM per account, Codespaces, archived Daytona OSS and homemade Firecracker orchestrator rejected for public multi-tenancy. Do not select multiple active production drivers initially. Abstract only a small SandboxDriver contract to keep future portability.

## 3. Topology

```mermaid
flowchart TB
  D[Native desktop Tauri] --> A[HTTPS API / ALB]
  M[Mobile Expo] --> A
  I[OIDC identity provider] --> A
  subgraph CP[Trusted control plane]
    A --> PG[Private PostgreSQL / RLS]
    A --> O[Transactional outbox]
    O --> Q[SQS commands]
    Q --> W[Trusted orchestration worker / reconciler]
    W --> PG
    A --> P[Approval and effect broker]
    W --> S[Private object storage / checkpoint artifacts]
    W --> V[KMS credential broker]
    V --> L[Private inference proxy / LiteLLM optional]
  end
  subgraph EP[Untrusted execution plane]
    X1[Session A / task / epoch] 
    X2[Session B / task / epoch]
    X3[Session C / task / epoch]
  end
  W -->|create inspect stop| X1
  W -->|create inspect stop| X2
  W -->|create inspect stop| X3
  X1 -->|scoped callback / heartbeat| A
  X2 -->|scoped callback / heartbeat| A
  X3 -->|scoped callback / heartbeat| A
  X1 -->|policy egress| L
  X2 -->|policy egress| L
  X3 -->|policy egress| L
  L --> U[Customer model API / approved endpoint]
  P --> G[GitHub App / exact repo and scoped effect]
  A --> N[Push notification service]
```

Trusted services never execute customer shell code. Sandbox process, plugins, repo, model output and uploaded archives are untrusted; no direct access to Postgres, KMS, secret manager, cloud deployment APIs, queues, other sessions, metadata or internal admin endpoints. Gateway alone has controlled provider credentials; supported native paths may use provider-scoped direct auth only after an adapter-specific policy/security and legal gate. No general credential proxy exposed publicly.

## 4. Invariants
- I01 Workspace-qualified IDs, authorization per operation before DB read, object delivery, dispatch, callback and effect; RLS using unprivileged application role, FORCE RLS where applicable, no BypassRLS role in app. Cross-tenant 404; same tenant but forbidden 403 where existence authorized.
- I02 Database is authoritative lifecycle, receipts, budgets, memberships. Queue duplicates and worker lease expiry are normal. Write job/command receipt/outbox atomically before HTTP 202. Unique scoped idempotency key + payload hash, conflicting reused key -> 409. No exactly-once claim.
- I03 One live execution environment per session (unique partial index + fenced lease + provider idempotency). Session sandbox never reused for another session, even within same tenant. Replacement sandbox increments epoch after old sandbox terminated/reconciled; no simultaneous epochs, secrets/checkpoints bound to session. One active run per session; other sessions can operate concurrently within limits.
- I04 Running is independent of clients; approvals and maximum admitted duration can pause or stop. Server-side heartbeat/lease only. Cancel/stop idempotent and confirmed from provider. Unknown state never recorded as success.
- I05 Credentials encrypted per workspace+owner+provider+version; keys not returned, logged, copied to checkpoints or shared automatically. Short-lived session-scoped capability, no unrestricted API key in arbitrary execution process. Direct BYOK exceptional only when approved, narrow scoped key, explicit risk retained; disable unsafe integration.
- I06 Production mTLS/service authentication as appropriate, public only API/TLS ingress, private trusted/control DB, execution subnets with default-deny egress by destination through controlled proxy, block private/internal/link-local/metadata/IP literal redirects and DNS rebinding; user endpoints vetted. No public terminal. System browser for native OAuth PKCE is not web user interface.
- I07 Source code and artifacts tied to exact source SHA. No universal cross-agent resume or hidden fallback. Native adapter capability manifests pinned. Explicit new session for runtime/provider change unless verified same semantics. Checkpoint integrity and no secrets, restore only authorized exact session epoch.
- I08 Admission reserves compute before scheduling, platform/tenant/user quotas and deadline, no unbounded retry or spend; external model usage billing to credential owner, no reliance solely on cloud alerts. Financial changes approval.
- I09 Effect broker revalidates current authorization, exact digest, expiry, one-time receipt and current repo SHA, never reruns ambiguous external effect automatically. High-risk approvals survive disconnected clients and expire fail-closed. No auto-merge/release.
- I10 Recovery: DB failover/restart, worker reconciliation with fencing, checkpoint-or-interrupted, no leaked instances; preserve data/allowlisted artifacts external to ephemeral task. Deletion tombstones + backup restore replay; no resurrection.

## 5. Boundaries and modules
Monorepo (author proposal), dependency flow: apps -> contracts/domain -> adapters; domain independent of AWS and SDKs.

| Module | Responsibility |
|---|---|
| apps/api | authentication/authorization, REST+SSE, server command validation, events and artifact authorization; internal callback endpoint separate trust |
| apps/worker | outbox relay, SQS consumption, leases/reconciliation, admission, SandboxDriver and approved effect broker dispatch |
| apps/runner | one trusted image entrypoint launches untrusted pinned agent subprocess; isolated workdir; session capability for scoped callback; no platform roles |
| packages/contracts | OpenAPI/JSON schemas, DTOs, error codes, adapter capability/event types, generated client |
| packages/domain | membership, session/run transition, approvals, quotas, effects, repositories, credentials ports; pure invariants |
| packages/db | migrations, repositories, RLS policy, transactions, scoped connection context |
| packages/sandbox | Fargate driver + fake; optional E2B/OpenSandbox driver after comparison |
| packages/agent-adapters | Codex, Claude, Antigravity, Mistral; fake fixture, capability registry; Python entrypoint bundled only with Antigravity |
| packages/provider-gateway | credential broker interfaces, policy enforcement, LiteLLM private integration limited route surface, direct adapter path |
| packages/client | typed API, PKCE flow, event replay, command idempotency |
| apps/desktop, apps/mobile | native application screens, secure OS token storage, reconnect, notification deep-links |
| infra | CDK TypeScript, IaC accounts/VPC/ECS/RDS/S3/SQS/ECR/KMS/ALB/monitoring, local fixtures/test harness |

Interfaces and event schemas in [domain](../../architecture/04-domain-api-lifecycle.md), [sandbox](../../architecture/02-sandbox.md), [providers](../../architecture/03-agent-providers-gateway.md). Production identities, audit, compliance and ops in security/operations.

## 6. Production gates and handoff
G0 verify exact release/license/terms, technical feasibility in synthetic fixtures, actual region and approved cap; compare OSS and baseline. G1 tenant/core API and two-tenant negative tests. G2 detached lifecycle/no orphan and checkpoint, approval/effect/usage, security review. G3 approved adapters and private gateway with live terms and tests. G4 native clients and E2E multi-device, invites, accessibility. G5 staging load/restore/incident/pentest; GA only after all R01–R12 and owner approval. No path assumes real customer data, subscriptions or provisioning without consent. Build/test in slices retained in production code; not disposable MVP. No active external orchestration pipeline change. Owner-selected Buildstow scope and repository binding are documented in ADR 0001; Linear is authoritative for task status. No implementation authorized by this baseline.
