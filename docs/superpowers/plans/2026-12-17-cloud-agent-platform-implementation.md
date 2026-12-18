# Buildstow — Cloud Agent Execution Platform — Implementation Plan

> For agentic workers: use Superpowers implementation/verification workflow task-by-task as appropriate. AI OS owner policy takes precedence: human-guided Cursor primary implementer; Manus only explicit secondary pickup; Codex principal architect/independent reviewer per risk, no automatic coding-agent delegation. This plan is not authorization to create repo/issues, implement, provision, deploy, publish or spend. Steps use checkbox tracking.

**Goal:** release a production-capable native-client multi-tenant coding-agent execution backend with exclusive session sandbox, durable async work and tenant-controlled provider credentials.
**Architecture:** modular TypeScript control plane, independently isolated session task and internal credential/approval brokers, event replay, RLS, explicit provider/runtime contracts. Fargate baseline pending G0; OSS comparison E2B/OpenSandbox. Private LiteLLM only for compatible approved routes.
**Tech stack:** Node LTS strict TypeScript/npm workspaces/Fastify/PostgreSQL/SQS/S3, AWS CDK+ECS/Fargate/RDS/KMS/OIDC; Linux amd64 sandbox; Tauri desktop, Expo mobile, Vitest/contract/integration/native tests; Python only inside Google adapter if needed.
**Spec:** [v4 design](../specs/2026-12-17-cloud-agent-platform-design.md), [product requirements](../../product/01-product-requirements.md), [sandbox](../../architecture/02-sandbox.md), [providers](../../architecture/03-agent-providers-gateway.md), [domain/API](../../architecture/04-domain-api-lifecycle.md), [security](../../security/05-security-threat-model.md), [operations](../../operations/06-production-sre.md), [quality gates](../../delivery/08-test-release-gates.md).

## Global constraints
- R01–R12 and I01–I10 normative until owner changes. Exactly four runtime IDs; OpenCode/Cline excluded. No automatic provider fallback or subscription token scraping. Key owner billed inference, compute entitled separately.
- One session = one exclusive physical sandbox at a time; one active run; immutable tenant/session/runtime/repo binding; replacement epoch only after confirmed stop. Defaults 2vCPU/4GiB/40GiB, run 60m, epoch 4h, idle grace 5m, approval wait <=10m; no client heartbeat dependence.
- Scope all data and objects by workspace and session; fresh membership, RLS, no public sandbox/admin UI, no platform keys in runner. KMS credentials and bounded grant; direct paths subject legal/security permission. Independent verification of provider lifecycle/effects/usage; no trusting runner assertion alone.
- Idempotency + receipt/outbox transaction, at-least-once queue, fencing, no unsafe replay. Stop and revoke fail closed; restore only verified checkpoint and exact grant. Logs content/secret redaction. Proposed retention 30d closed sessions/artifacts, 14d operational logs, 180d audit, 30d backups; validate owner/legal.
- Zero unapproved spend, production resource changes gated exact authorization; no assumption test environment/repo exists. G0 vendor compatibility/security terms/cost required; all four runtime release tests mandatory or explicit owner scope change. Production SLA promises require measured evidence.
- Tests use synthetic code and fixture credentials; actual provider tests only account/terms/cost-approved. Source code review, CI, changed head re-review and explicit human approval. Linear canonical backlog and GitHub code/PR/CI, no delegate/auto-execution trigger labels; verify Buildstow repository and exact Linear project P-PET-16 on every pickup.

## Review focus — tests pinned to owning tasks
1. Ambiguous provision/replayed queue and stale epoch cannot create duplicate environment/effect — T07/T08/T10/T14.
2. Same-tenant and cross-tenant session/credential isolation, role revoked mid-run — T03/T06/T09/T13/T18/T27.
3. Session detached from both clients, approval stale/replay, checkpoint tamper — T10/T11/T12/T21/T23.
4. Unknown stop/actual cost race cannot release reservation or admit over cap — T15/T26/T29.
5. Restored backups and late uploads must not revive deleted data/grants; runner claims not proof — T24/T28/T29.

## Workstreams and sequence
G0 preflight/ADR, G1 production foundations, G2 execution and security, G3 runtime matrix + gateway, G4 native clients, G5 GA hardening. All tasks use dependency graph rather than numeric order. Some phases may parallelize only after interfaces are reviewed, no uncontrolled coding-agent delegation. T25 staging IaC precedes real isolated cloud tests; T08 driver initially fake/dry-run, T09 real egress verified before code executes. Optional T31 not a GA critical path or funded scope without owner decision. File paths and interfaces are proposed repo structure; verify actual repo on handoff and reconcile ADRs before implementation. 

## Verification conventions
T01 must define npm run test, npm run typecheck, npm run lint, npm run build, npm run test:integration (real Pg + fixtures), per-task Vitest config. Commands below are expected future commands, not executed now; path/test name exact test spec. Use `npm exec -- vitest run <test-file>` for TS tests, `npm run test:integration` for service fixtures, corresponding OS e2e/CI for native. Run failing tests before implementation, then green and relevant security/contract suites. Commit only task-specific paths after review; no direct main pushes, no implementation during this planning turn. Cloud evidence separately recorded and gated.


### T00: Supplier, architecture and production feasibility decision

**Execution evidence (18 Dec 2026):** [G0 evidence package](../../research/g0-evidence.md), [decision](../../research/g0-decision.md) and [machine-readable contract](../../research/g0-decision.json). Current outcome **STOP / BLOCKED**; Fargate Frankfurt candidate only. Offline fixtures and public calculator do not prove deployed security. Owner account/cap/terms approval, live evidence and independent review remain mandatory; T01/T25 stay blocked.

**Gate:** G0 | **Dependencies:** none | **Estimate:** 3–6 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `docs/research/11-evidence-adrs.md`
- `docs/research/g0-evidence.md`

**Interfaces:** EvidenceDecision {driver,region,approvedAuthModes,licenseRefs,versionPins,costEnvelope,decision}; no cloud or provider calls without exact authorization. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Define evidence checklist: g0_decision_check: Fargate vs E2B OSS vs OpenSandbox; record KVM/HA/isolation/region and costs, provider legal + auth matrix, LiteLLM CVE and license, approved limits; missing evidence => BLOCKED, no claim of tests that not run.
- [ ] Record public research and exact gaps; verify version/license/terms, no unauthorized cloud test.
- [ ] Read official versions and terms; fixture feasibility and independent security design review. Owner chooses exact project/budget, staging resources/driver. Use synthetic fixtures; AWS price calculator, collect evidence, explicit GO or STOP. Do not equate paper study with deployed feasibility.
- [ ] Verify owner-signed decision + reviewed updated ADR, fixture evidence and actual account bounds; any missing mandatory evidence blocks relevant work.
- [ ] Review docs-only diff, prepare PR after exact repo/approval.

### T01: Repository, contracts, CI and pinned supply chain

**Gate:** G1 | **Dependencies:** T00 | **Estimate:** 2–3 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `package.json`
- `package-lock.json`
- `packages/contracts/src/index.ts`
- `packages/contracts/test/schema.test.ts`
- `.github/workflows/ci.yml`

**Interfaces:** RuntimeId, AgentEvent, DomainError, typed REST schemas, VerifyEvidence; pinned lockfile and Node LTS; scripts lint,typecheck,test,test:integration,build. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `registry_excludes_retired_agents`: runtime enums exactly codex/claude-code/google-antigravity/mistral-vibe; fail unknown values; dependency signatures/SBOM/SCA fixtures.
- [ ] Run `npm exec -- vitest run packages/contracts/test/schema.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Monorepo strict TypeScript, Fastify, schema validation; Vitest and PostgreSQL CI; deterministic mocks. CI checks no secrets, version pins, dependency scan; no deployment from PR. Create minimal test harness and per-package test scripts. Preserve existing npm/CI contract: npm workspaces and npm ci with a committed package-lock.json.
- [ ] Run `npm exec -- vitest run packages/contracts/test/schema.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T02: Native identity and registration

**Gate:** G1 | **Dependencies:** T01 | **Estimate:** 2–4 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `apps/api/src/modules/auth.ts`
- `packages/domain/src/identity.ts`
- `packages/db/migrations/001_identity.sql`
- `apps/api/test/auth.test.ts`

**Interfaces:** authenticate(token): Promise<Principal>; ensurePersonalWorkspace(principal): Promise<Workspace>; issuer/subject identity. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `oidc_invalid_and_duplicate_registration`: bad issuer/audience/expiry => 401, repeated verified identity -> one user/one personal ws, MFA step-up invalid denied.
- [ ] Run `npm exec -- vitest run apps/api/test/auth.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Use established OIDC/Cognito candidate; authorization code PKCE, verified email and current principal, secure session settings. Atomic first login free of race; 001 includes minimal workspace/membership tables and transaction, T03 adds RBAC/invitation policies and composite scopes; no own password auth.
- [ ] Run `npm exec -- vitest run apps/api/test/auth.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T03: Workspace tenancy, RBAC and invitation lifecycle

**Gate:** G1 | **Dependencies:** T02 | **Estimate:** 4–6 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/db/migrations/002_tenants.sql`
- `packages/db/src/tenant-context.ts`
- `packages/domain/src/membership.ts`
- `apps/api/src/modules/workspaces.ts`
- `apps/api/test/tenancy.test.ts`

**Interfaces:** authorize(principal,workspaceId,action,resource?): Promise<AccessGrant>; invite/accept/updateMembership; scoped DB transaction. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `tenant_isolation_invites`: 2 tenants, duplicate acceptance rejected, wrong email/expired token rejected, no last owner removal, RLS denies wrong tenant workspace/membership, revoked actor denied; personal-session controls verified once T07 schema exists.
- [ ] Run `npm exec -- vitest run apps/api/test/tenancy.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Composite FKs, FORCE RLS, non-bypass role, crypto-hash invite, 72h, permission matrix and revision. Fresh checks on every API/worker/storage use. Public invite sends require explicit user action; no cross-tenant existence leaks.
- [ ] Run `npm exec -- vitest run apps/api/test/tenancy.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T04: GitHub App read connection and verified source identity

**Gate:** G1 | **Dependencies:** T03 | **Estimate:** 3–4 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/domain/src/repositories.ts`
- `apps/api/src/modules/repositories.ts`
- `apps/worker/src/git-broker.ts`
- `apps/api/test/repo.test.ts`

**Interfaces:** connectInstallation(principal,workspaceId,installationId,repoId); authorizeCheckout(grant,repoId,baseSHA): CheckoutGrant. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `wrong_installation_or_repo_rejected`: forged callback, cross-ws repo, changed permission, incorrect SHA => denied; read-only bundle token limited repo/ref.
- [ ] Run `npm exec -- vitest run apps/api/test/repo.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Verify callback state, installation and repo immutable ID + exact SHA, scoped read token behind broker; no write token or private key in runner. Signed archive/source bundle, filter unsafe paths.
- [ ] Run `npm exec -- vitest run apps/api/test/repo.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T05: Registration abuse, quota policy and entitlement

**Gate:** G1 | **Dependencies:** T03 | **Estimate:** 2–3 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/domain/src/quota-policy.ts`
- `apps/api/src/modules/entitlements.ts`
- `apps/api/test/abuse.test.ts`

**Interfaces:** getQuotaPolicy(workspaceId): QuotaPolicy; checkComputeEntitlement(grant,profileId): AdmissionPolicy. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `public_signup_no_compute`: verified signup has no compute until entitled; duplicate invites/rate burst blocked; policy changes require owner/admin grant.
- [ ] Run `npm exec -- vitest run apps/api/test/abuse.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Separate signup identity from compute entitlement. Rate limit IP/device/account/invites, no unlimited free; configure 2 user/5 tenant/20 platform defaults and approved capacity.
- [ ] Run `npm exec -- vitest run apps/api/test/abuse.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T06: BYOK credential vault and scoped broker

**Gate:** G1 | **Dependencies:** T03 | **Estimate:** 4–6 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/db/migrations/003_credentials.sql`
- `packages/provider-gateway/src/credential-broker.ts`
- `apps/api/src/modules/credentials.ts`
- `apps/api/test/credentials.test.ts`

**Interfaces:** storeCredential(grant,input): CredentialMetadata; issueCapability(grant,sessionId,epoch,model): SessionCapability; revokeCredential(id,expectedVersion). Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `secret_vault_scope`: ciphertext only, tenant A cannot get B key, plaintext never returned/logged, personal not shared, stale/revoked key denied; mocked validation has no spend.
- [ ] Run `npm exec -- vitest run apps/api/test/credentials.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: KMS envelope context+rotation, write-only ingress, explicit workspace shared grant. Test sentinel, no raw secrets in agent. Direct provider path gated. Credential TTL <=10m, refresh on fresh auth. Before session schema, test against injected fake ActiveSessionGrant port; actual scope and epoch in T10/T13.
- [ ] Run `npm exec -- vitest run apps/api/test/credentials.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T15: Atomic resource reservation and cost ledger

**Gate:** G1 | **Dependencies:** T05, T06 | **Estimate:** 3–5 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/db/migrations/004_usage.sql`
- `packages/domain/src/admission.ts`
- `apps/api/src/modules/usage.ts`
- `packages/domain/test/admission.test.ts`

**Interfaces:** reserve(grant,sessionId,runId,profile,deadline): Reservation; settle(reservationId,observed): UsageRecord. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `concurrent_cap_never_overshoots`: two requests last slot => one grant, duplicate receipt no double reserve, unknown stop keeps reservation, unentitled denied.
- [ ] Run `npm exec -- vitest run packages/domain/test/admission.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Lock quota rows or serializable transaction; worst-case time/CPU/RAM/disk reserve with margin and platform cap. Estimate vs actual separate; stop switch; usage ledger append-only, opaque session/run references before T07 migration attaches composite foreign keys, future provider meter integration.
- [ ] Run `npm exec -- vitest run packages/domain/test/admission.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T07: Durable commands, outbox, SQS and lease fencing

**Gate:** G2 | **Dependencies:** T03, T15 | **Estimate:** 4–6 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/db/migrations/005_sessions_commands.sql`
- `packages/db/src/commands.ts`
- `apps/api/src/modules/sessions.ts`
- `apps/worker/src/outbox.ts`
- `apps/worker/test/outbox.test.ts`

**Interfaces:** createCommand(grant,input,key): Receipt; claimCommand(id): FencedLease; relayOutbox(); transition(id,expectedRevision,fence). Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `atomic_receipt_and_outbox`: crash before commit => no accepted job; after commit before send => one logical job; duplicate payload returns same receipt; mismatch => 409; expired worker cannot update.
- [ ] Run `npm exec -- vitest run apps/worker/test/outbox.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Create logical session separately without allocating compute; first POST run creates run/receipt/reservation/outbox one tx and schedules sandbox; unique active run/env model, SQS at-least-once and DLQ; server-generated commit seq and typed state. No side effect from expired fence.
- [ ] Run `npm exec -- vitest run apps/worker/test/outbox.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T25: Production AWS IaC and isolated staging foundation

**Gate:** G2 | **Dependencies:** T00, T01, T02, T06, T07, T15 | **Estimate:** 5–8 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `infra/cdk.json`
- `infra/lib/network-stack.ts`
- `infra/lib/data-stack.ts`
- `infra/lib/control-stack.ts`
- `infra/lib/execution-stack.ts`
- `infra/test/stacks.test.ts`

**Interfaces:** synth(env): IaC template; outputs typed resource refs; staging/prod accounts distinct. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `infra_security_assertions`: DB private, two AZ control, KMS encrypted data, no task role untrusted, constrained PassRole, no public exec port, WAF TLS, budgets+alarms defined.
- [ ] Run `npm exec -- vitest run infra/test/stacks.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: CDK synth/tests initially no cloud writes. Provision staging only after owner exact approval, account+region+cost evidence. RDS/S3/SQS/ECR/ECS/ALB/OIDC/KMS/observability; no automatic deploy.
- [ ] Run `npm exec -- vitest run infra/test/stacks.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T08: Exclusive sandbox driver and runner bootstrap

**Gate:** G2 | **Dependencies:** T07, T25 | **Estimate:** 4–6 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/sandbox/src/driver.ts`
- `packages/sandbox/src/fargate.ts`
- `apps/runner/src/bootstrap.ts`
- `packages/sandbox/test/driver.contract.test.ts`

**Interfaces:** SandboxDriver.provision(spec,idempotencyToken),inspect(ref),stop(ref,reason),listManaged(); EnvironmentRef. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `one_exclusive_env_per_session`: same session parallel create -> one env, different sessions unique identities/disks, task uses bound image, stale epoch bootstrap denied; provider timeout unknown reconciles.
- [ ] Run `npm exec -- vitest run packages/sandbox/test/driver.contract.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Use Fargate task per session, deterministic token, env epoch/fence/private callbacks, nonroot pinned image, 2vCPU/4GiB/40GiB provisional. Fake driver tests first; real staging smoke only after T09 egress controls and owner approval; OSS candidate comparator gated.
- [ ] Run `npm exec -- vitest run packages/sandbox/test/driver.contract.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T09: Sandbox egress policy and scoped artifact/dependency broker

**Gate:** G2 | **Dependencies:** T04, T06, T08, T25 | **Estimate:** 4–7 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/provider-gateway/src/egress-policy.ts`
- `apps/api/src/modules/internal-runner.ts`
- `infra/lib/execution-network.ts`
- `apps/api/test/egress.test.ts`

**Interfaces:** authorizeEgress(capability,route,method,destination): EgressGrant; bootstrap(oneTimeGrant): SessionCapability; issueArtifactGrant(ref,digest,size). Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `network_deny_escape`: private/link-local/metadata/IP literal, DNS redirect/bypass, foreign callback, unauthorized model/registry, raw CONNECT and bogus audience deny; no general cloud/task credentials.
- [ ] Run `npm exec -- vitest run apps/api/test/egress.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Default-deny private subnet, explicit authenticated broker endpoints/dependency read proxy and fixed hostname+method policies. Broker resolves DNS/reject rebind; per-object upload grants max size/hash. Test real network negative cases in staging before arbitrary code.
- [ ] Run `npm exec -- vitest run apps/api/test/egress.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T10: Detached session lifecycle and reconciliation

**Gate:** G2 | **Dependencies:** T07, T08, T09, T15 | **Estimate:** 5–8 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `apps/worker/src/session-orchestrator.ts`
- `apps/worker/src/reconciler.ts`
- `apps/runner/src/supervisor.ts`
- `apps/api/src/modules/events.ts`
- `apps/worker/test/lifecycle.test.ts`

**Interfaces:** startRun(receipt): Promise<RunRef>; cancelRun(grant,runId); reconcile(); appendEvent(capability,event): CommittedEvent; getEvents(cursor). Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `disconnect_and_orphan`: disconnect all clients, admitted work persists; worker crash after RunTask, lease expiry and stale event => one env, no false success; cancel until provider stopped; chronological committed replay.
- [ ] Run `npm exec -- vitest run apps/worker/test/lifecycle.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Server heartbeat/deadline only, SQS receipt, explicit states, cap deadlines 60m run/4h epoch, 5m idle, reconcile provider observations, 30s sweep with alarm unknown. Runner status not sole authority.
- [ ] Run `npm exec -- vitest run apps/worker/test/lifecycle.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T11: Durable approvals and high-risk action policy

**Gate:** G2 | **Dependencies:** T10, T03 | **Estimate:** 3–4 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/domain/src/approval.ts`
- `apps/api/src/modules/approvals.ts`
- `apps/worker/src/approval-delivery.ts`
- `apps/api/test/approvals.test.ts`

**Interfaces:** requestApproval(run,action,digest,expectedSHA,policyVersion): ApprovalRequest; decide(grant,requestId,decision,digest,revision): ApprovalReceipt. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `approval_replay_wrong_digest`: wrong revision/SHA/role, expired <=10m, double decision, revoked grant all deny; no effect before valid approval.
- [ ] Run `npm exec -- vitest run apps/api/test/approvals.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Separate durable one-time decision, re-auth and local bounded edit/test vs brokered effect. Native runtime permission support capability gate; if no interception disable unsafe action; no default approvals.
- [ ] Run `npm exec -- vitest run apps/api/test/approvals.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T12: Checkpoint, artifact validation, pause and restore

**Gate:** G2 | **Dependencies:** T10, T09 | **Estimate:** 4–6 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/domain/src/checkpoints.ts`
- `apps/runner/src/checkpoint.ts`
- `apps/worker/src/restore.ts`
- `apps/api/src/modules/artifacts.ts`
- `apps/worker/test/checkpoint.test.ts`

**Interfaces:** commitCheckpoint(capability,manifest): CheckpointRef; restoreCheckpoint(grant,sessionId,checkpointId): RestorePlan; pauseSession(grant,sessionId). Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `checkpoint_no_cross_session`: tampered SHA/path traversal/symlink/oversize/secret sentinel => reject; same session new epoch after stopped; last verified state with loss warning.
- [ ] Run `npm exec -- vitest run apps/worker/test/checkpoint.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Manifest and scoped S3 grants, verify digest+size, redact/exclude credentials; preserve approved untracked files; checkpoints at boundary and <=5m if feasible; no claim exact process memory. Quarantine late upload.
- [ ] Run `npm exec -- vitest run apps/worker/test/checkpoint.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T13: Revocation propagation and cancellation

**Gate:** G2 | **Dependencies:** T03, T06, T10, T11, T12 | **Estimate:** 3–4 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/domain/src/revocation.ts`
- `apps/worker/src/revoke-session.ts`
- `apps/api/test/revocation.test.ts`

**Interfaces:** revokeAccess(grant,target,revision): RevocationReceipt; checkSessionGrant(sessionId,epoch): ActiveGrant. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `revocation_during_running_or_wait`: removed actor/key/repo => no new model grant/effect or event reads; stop/freeze, invalidate approval, late callback/artifact inaccessible.
- [ ] Run `npm exec -- vitest run apps/api/test/revocation.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Versioned membership/credential/repo grant, revoke capabilities immediately and active sessions stop/reconcile. Shared session explicit new authorization rather than silent owner substitution.
- [ ] Run `npm exec -- vitest run apps/api/test/revocation.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T14: Trusted GitHub effect broker and review artifacts

**Gate:** G2 | **Dependencies:** T04, T11, T12, T13 | **Estimate:** 3–5 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `apps/worker/src/effect-broker.ts`
- `packages/domain/src/effects.ts`
- `apps/api/src/modules/effects.ts`
- `apps/worker/test/effects.test.ts`

**Interfaces:** executeEffect(grant,approvalId,action,digest,expectedSha): EffectReceipt; reconcileEffect(receipt): EffectObservation. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `effect_timeout_no_duplicate`: unauthorized shell push blocked, altered patch/ref denied, ambiguous upstream timeout => UNKNOWN then read-only reconcile, one reviewed push/PR only.
- [ ] Run `npm exec -- vitest run apps/worker/test/effects.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Broker exact branch/base SHA/patch, narrow short-lived write token only for approved effect, durable receipt, no force push/merge/deploy; test against approved disposable repository only.
- [ ] Run `npm exec -- vitest run apps/worker/test/effects.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T18: Private LiteLLM gateway and credential policy

**Gate:** G3 | **Dependencies:** T06, T09, T13, T15 | **Estimate:** 4–7 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/provider-gateway/src/model-policy.ts`
- `packages/provider-gateway/src/litellm.ts`
- `infra/lib/gateway-stack.ts`
- `packages/provider-gateway/test/gateway.test.ts`

**Interfaces:** authorizeModel(capability,runtime,modelAlias): UpstreamGrant; callModel(grant,request): AsyncIterable<ModelEvent>. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `litellm_cross_tenant_and_advisory_regressions`: wrong alias/epoch, injected api_base/api_key/team header, SSRF, unsafe passthrough/MCP disabled; no content/secret/cross-tenant log; applicable unfixed CVE blocks.
- [ ] Run `npm exec -- vitest run packages/provider-gateway/test/gateway.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Private broker, restricted endpoints, pinned signed digest verified advisory patches, OSS capabilities/enterprise limits; controlled per-tenant mapping and masked usage. If native parity fails choose approved bypass; no hidden fallback.
- [ ] Run `npm exec -- vitest run packages/provider-gateway/test/gateway.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T16: Codex App Server adapter

**Gate:** G3 | **Dependencies:** T10, T11, T12, T13, T18 | **Estimate:** 4–6 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/agent-adapters/src/codex.ts`
- `apps/runner/images/codex.Dockerfile`
- `packages/agent-adapters/test/codex.contract.test.ts`

**Interfaces:** AgentAdapter.describe/start/cancel/respondApproval/createCheckpoint/restore; RuntimeId=codex. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `codex_contract`: thread/turn events, tool approval, interrupt, checkpoint resume, Responses native/gateway compare, wrong provider key and quota no fallback.
- [ ] Run `npm exec -- vitest run packages/agent-adapters/test/codex.contract.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Official App Server pinned schema and API-key route. Verify hosted terms, no chatgpt account token scraping. Record exact capabilities and legal review; if route not supported disable.
- [ ] Run `npm exec -- vitest run packages/agent-adapters/test/codex.contract.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T17: Claude Code Agent SDK adapter

**Gate:** G3 | **Dependencies:** T10, T11, T12, T13, T18 | **Estimate:** 4–6 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/agent-adapters/src/claude.ts`
- `apps/runner/images/claude.Dockerfile`
- `packages/agent-adapters/test/claude.contract.test.ts`

**Interfaces:** AgentAdapter; RuntimeId=claude-code. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `claude_contract`: native Messages/tool blocks/approval/cancel, restore, customer key scope, subscription-token intermediation denied, direct native auth verified; gateway only synthetic parity until explicit approval.
- [ ] Run `npm exec -- vitest run packages/agent-adapters/test/claude.contract.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Commercial Terms and hosted conditions gate; unmodified published binary and all built-in auth methods preserved unless written agreement; direct customer billing/auth only, no Claude.ai token intermediation. No live LiteLLM Claude routing without reviewed permission. If security and terms conflict block whole adapter. Fixture tests then authorized live smoke; restricted effects outside agent.
- [ ] Run `npm exec -- vitest run packages/agent-adapters/test/claude.contract.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T19: Google Antigravity/Gemini adapter

**Gate:** G3 | **Dependencies:** T10, T11, T12, T13, T18 | **Estimate:** 5–8 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/agent-adapters/src/google.ts`
- `apps/runner/google/adapter.py`
- `apps/runner/images/antigravity.Dockerfile`
- `packages/agent-adapters/test/google.contract.test.ts`

**Interfaces:** AgentAdapter; RuntimeId=google-antigravity; protocol version, approved Gemini/enterprise auth capabilities. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `google_contract`: agy headless/SDK streaming tool args and capability/approval cancel, checkpoint, auth API key or scoped ADC; no consumer Gemini CLI login; gateway/native comparison.
- [ ] Run `npm exec -- vitest run packages/agent-adapters/test/google.contract.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Prefer documented CLI path or Python SDK if alpha maturity/permission and release tests pass; pinned runtime, no unsupported Google OAuth or workspace personal key. Native endpoint if LiteLLM incompatible, official terms gate.
- [ ] Run `npm exec -- vitest run packages/agent-adapters/test/google.contract.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T20: Mistral Vibe adapter

**Gate:** G3 | **Dependencies:** T10, T11, T12, T13, T18 | **Estimate:** 3–5 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/agent-adapters/src/mistral.ts`
- `apps/runner/images/vibe.Dockerfile`
- `packages/agent-adapters/test/mistral.contract.test.ts`

**Interfaces:** AgentAdapter; RuntimeId=mistral-vibe; ACP negotiated session capability. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `vibe_contract`: session lifecycle, tool+approval events, cancel/recovery, explicit BYOK, unsupported ACP version and model reject.
- [ ] Run `npm exec -- vitest run packages/agent-adapters/test/mistral.contract.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Use pinned Vibe CLI/ACP version, documented machine-readable endpoint and customer API key. Keep unsupported resume/approval capabilities disabled; no invisible fallback.
- [ ] Run `npm exec -- vitest run packages/agent-adapters/test/mistral.contract.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T21: Generated REST client, replay and native auth

**Gate:** G4 | **Dependencies:** T10, T11, T13, T14, T16, T17, T19, T20 | **Estimate:** 3–4 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/client/src/api.ts`
- `packages/client/src/replay.ts`
- `packages/client/src/auth.ts`
- `packages/client/test/reconnect.test.ts`

**Interfaces:** AgentClient.createSession/startRun/getEvents/cancel/decide; replay(afterSeq,events): ReplayState. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `device_reconnect_replay`: lost 202 retry same receipt, reorder/duplicate events de-duped, cursor 410 snapshot, revoked token deny, no local cleartext secret.
- [ ] Run `npm exec -- vitest run packages/client/test/reconnect.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Generate typed API from OpenAPI; PKCE system-browser flow + secure store abstraction, SSE replay/poll status fallback. Keep API compatibility previous client version.
- [ ] Run `npm exec -- vitest run packages/client/test/reconnect.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T22: Desktop native client

**Gate:** G4 | **Dependencies:** T21 | **Estimate:** 5–8 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `apps/desktop/src/App.tsx`
- `apps/desktop/src/features/sessions.tsx`
- `apps/desktop/src/features/workspaces.tsx`
- `apps/desktop/src-tauri/tauri.conf.json`
- `apps/desktop/test/desktop.e2e.ts`

**Interfaces:** Native desktop uses AgentClient only, secure credential storage; provider config capability matrix. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `desktop_detached_job`: login+invite+BYOK+launch, close app, reopen and restore history/diff, revoke or cancel correctly.
- [ ] Run `npm run test:integration (or planned native/load/release evidence command)` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Tauri 2 React, cross-platform signing/updater, accessible UI, session navigation, artifact diff/test, approvals and quotas. No public terminal, no web UI, no raw API key retained.
- [ ] Run `npm run test:integration (or planned native/load/release evidence command)`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T23: Mobile native client and notifications

**Gate:** G4 | **Dependencies:** T21 | **Estimate:** 5–8 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `apps/mobile/src/App.tsx`
- `apps/mobile/src/features/sessions.tsx`
- `apps/mobile/src/push.ts`
- `apps/api/src/modules/notifications.ts`
- `apps/mobile/test/mobile.e2e.ts`

**Interfaces:** AgentClient + registerDevice(principal,deviceToken); notifications opaque session/approval ID. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `mobile_approve_after_disconnect`: desktop launch then mobile replay, approval exact digest, invalid deep link/revoked denied, push message contains no source/token.
- [ ] Run `npm run test:integration (or planned native/load/release evidence command)` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Expo RN iOS/Android, secure token store, generic APNs/FCM payload, accessible large diffs/log pagination. Push best effort; refresh status on opening. App store review/signing gated.
- [ ] Run `npm run test:integration (or planned native/load/release evidence command)`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T24: Tenant retention, export and deletion restore protection

**Gate:** G5 | **Dependencies:** T12, T13 | **Estimate:** 3–5 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/db/migrations/006_retention.sql`
- `apps/worker/src/retention.ts`
- `apps/api/src/modules/export.ts`
- `apps/worker/test/retention.test.ts`

**Interfaces:** exportWorkspace(grant): ExportReceipt; requestDeletion(grant,scope,revision): DeletionReceipt; replayTombstones(). Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `restore_no_resurrection`: old backup + tombstones, stale artifacts/import denied; auth before export; purge derived object and key/grant refs; retain only policy audit.
- [ ] Run `npm exec -- vitest run apps/worker/test/retention.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Apply 30d closed sessions/artifacts, 14d op logs, 180d audit, backup 30d defaults subject privacy approval; export grace 7d when authorized, legal holds, verified purge. Explicit owner deletion approval, no restore of stale credentials.
- [ ] Run `npm exec -- vitest run apps/worker/test/retention.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T28: Trustworthy audit, telemetry and alerting

**Gate:** G5 | **Dependencies:** T10, T14, T15, T18, T25 | **Estimate:** 3–5 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/domain/src/audit.ts`
- `apps/api/src/modules/audit.ts`
- `apps/worker/src/observability.ts`
- `infra/lib/observability.ts`
- `apps/api/test/audit.test.ts`

**Interfaces:** recordAudit(principal,action,digest,outcome): AuditRef; observeUsage(providerRef): UsageObservation; redactedTrace(). Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `audit_untrusted_runner`: forged runner success not external effect proof; provider state and billing reconciliation; tenant audit query scoped; secret sentinel absent from telemetry.
- [ ] Run `npm exec -- vitest run apps/api/test/audit.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Append-only metadata, access/review operator audit, run/event correlation, SLO metrics and alert alarms; untrusted vs trusted observations marked, no prompts/PII.
- [ ] Run `npm exec -- vitest run apps/api/test/audit.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T29: Recovery, deployment rollback and incident drills

**Gate:** G5 | **Dependencies:** T24, T25, T28 | **Estimate:** 4–6 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `infra/lib/backup.ts`
- `docs/operations/06-production-sre.md`
- `ops/drills/recovery.md`
- `apps/worker/test/recovery.test.ts`

**Interfaces:** restore validation and admission freeze/reconcile procedures; signed release manifest. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `pitr_restore_with_tombstones`: recover in staging, timers and unknown compute reconcile, old grants denied, measured RTO/RPO; rollback prior compatible image, incident alert proof.
- [ ] Run `npm exec -- vitest run apps/worker/test/recovery.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Implement backup encrypted, restore drills, release blue/green/rolling and schema expand-contract, failover, incident/kill switch with authorization. No production changes during test.
- [ ] Run `npm exec -- vitest run apps/worker/test/recovery.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T26: Capacity, abuse and cost-load validation

**Gate:** G5 | **Dependencies:** T05, T10, T15, T18, T22, T23, T24, T28 | **Estimate:** 3–5 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `tests/load/session-load.ts`
- `tests/e2e/tenant-matrix.test.ts`
- `docs/operations/capacity-evidence.md`

**Interfaces:** bounded load fixtures, metrics and cost evidence. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `20 concurrent sessions + 100 client reads, 10 starts/min, 1000 events/min; no cross-session leak, no quota breach, measure p95/actual costs/cancel/queue age`: 20 concurrent sessions + 100 client reads, 10 starts/min, 1000 events/min; no cross-session leak, no quota breach, measure p95/actual costs/cancel/queue age.
- [ ] Run `npm exec -- vitest run tests/e2e/tenant-matrix.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Staging synthetic and mocked inference, separately capped live smoke. Compare measured driver TCO, price/entitlement assumptions, revise limits with owner approval.
- [ ] Run `npm exec -- vitest run tests/e2e/tenant-matrix.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T27: Independent security review and supplier/privacy gate

**Gate:** G5 | **Dependencies:** T09, T13, T14, T16, T17, T18, T19, T20, T24, T26, T28, T29 | **Estimate:** 4–8 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `docs/security/security-review-evidence.md`
- `tests/security/tenant-attack-matrix.test.ts`
- `docs/delivery/release-evidence.md`

**Interfaces:** independent review evidence tied exact head SHA and image digest; issue list severity and disposition. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `pentest_acceptance`: BOLA/RLS, egress, runner escape boundary, credential vault, gateway advisories, malicious repo, replay, SSO, data residency/retention; zero unresolved critical/high applicable.
- [ ] Run `npm exec -- vitest run tests/security/tenant-attack-matrix.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Authorized staging pentest and independent reviewer, SBOM/advisory review, supplier legal and DPA approvals, privacy and handling. No claim independent review by implementer. Block GA on failures.
- [ ] Run `npm exec -- vitest run tests/security/tenant-attack-matrix.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T30: Production launch and commercial readiness

**Gate:** G5 | **Dependencies:** T22, T23, T26, T27, T29 | **Estimate:** 2–4 engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `docs/delivery/release-evidence.md`
- `docs/operations/07-cost-capacity.md`
- `docs/delivery/go-live-checklist.md`

**Interfaces:** ReleaseDecision {commitSha,digests,gateResults,ownerApproval,budget,entitlementPolicy,rollbackOwner}. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `all_release_gates`: R01–R12, G0–G5, pricing or capped entitled compute, incident/support/oncall, payments/terms/region approved; any missing BLOCKED.
- [ ] Run `npm run test:integration (or planned native/load/release evidence command)` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Explicit owner approval for production provisioning/deploy/release and public registration; allowlist controlled onboarding, measured rollout, no new subscriptions or autonomous agent/Linear writes.
- [ ] Run `npm run test:integration (or planned native/load/release evidence command)`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

### T31: OSS driver production adoption decision and implementation

**Gate:** OPTIONAL | **Dependencies:** T08, T09, T10, T12, T26, T27 | **Estimate:** 5–12+ engineer-days (rough, excludes vendor approval/waits).

**Files (proposed):**
- `packages/sandbox/src/oss-driver.ts`
- `infra/oss/README.md`
- `packages/sandbox/test/driver.contract.test.ts`

**Interfaces:** same SandboxDriver contract; approved migration of one driver, no shared production routing. Consumes the approved contracts of dependencies, produces this contract for dependents.

- [ ] Write failing test / evidence fixture `oss_equivalence`: same E01–E10, HA node loss/KVM/restore/outbound policy, measured >20% annual TCO benefit or sovereign need, independent review.
- [ ] Run `npm exec -- vitest run packages/sandbox/test/driver.contract.test.ts` before the change; expect the new assertion to fail for missing behavior. If a docs/infra/evidence gate, demonstrate the missing required artifact or failing assertion.
- [ ] Implement the specified interface/files: Only after owner decision choose E2B self-host OR OpenSandbox with VM-grade runtime, not both; pinned license/deployment, host security, maintenance HA. Replace or explicitly scoped migration via checkpoint, not parallel default.
- [ ] Run `npm exec -- vitest run packages/sandbox/test/driver.contract.test.ts`, relevant integration and CI checks; expected exact new test passes and no regressions. For actual cloud/provider behavior record approved staging proof, versions, cost, logs and SHA.
- [ ] Review changed paths and acceptance evidence. Prepare task-specific commit/PR for human-guided Cursor and independent Codex/human reviewer based on risk; commit only exact paths after authorization. No automatic merge.

## Final coverage

R01 T02/T03/T05; R02 T08/T09/T10/T12; R03 T10/T21/T22/T23; R04 T16/T17/T19/T20; R05 T06/T15/T18; R06 T04/T14; R07 T07/T10/T12/T13; R08 T11/T14/T23; R09 T03/T06/T09/T13/T15/T24/T27/T28; R10 T02/T21/T22/T23; R11 T25/T26/T28/T29/T30; R12 T00/T05/T15/T30. All requirements have an owning gate/test; actual evidence remains OPEN.

## Handoff
Project/repository binding verified 18 Dec 2026. All 32 work packages mapped to live Linear issues in [backlog mapping](../../delivery/09-linear-backlog.md); T31 is deferred optional. Review this design/PR; choose approved G0 actions and explicitly select the first task for human pickup. Canonical owner remains human, Cursor primary, Manus explicit alternate. No Delegate or automatic execution.
