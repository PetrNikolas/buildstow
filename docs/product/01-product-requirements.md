# Buildstow product requirements — production target

Status: PROPOSED, 17. 12. 2026. Requirements explicitly requested by owner are marked REQUIRED. Defaults are author proposals, not purchase or launch approval.

## Intent
A customer can safely initiate coding work from desktop or mobile, leave both devices, and later observe/control the same cloud session. Target users: software engineers and small/medium engineering teams; public registration after release gates. Cloud-owned execution; customer-owned model billing. A native client is a UX choice, not a security boundary.

## Requirements

| ID | Requirement / acceptance |
|---|---|
| R01 | REQUIRED: sign-up/sign-in, verified identity, personal workspace and company workspace; invite and remove users, switch tenant. Membership determines authorization, not client-supplied tenant ID. |
| R02 | REQUIRED: Linux cloud execution, one exclusively assigned sandbox per agent session, never concurrent cross-session/cross-tenant reuse. Sequential runs inside that session preserve work within approved quotas; restart creates a replacement sandbox epoch, never a shared sandbox. |
| R03 | REQUIRED: desktop + mobile API clients. Submit, status, streaming, reconnect, stop and approvals. Closing app/network must not cancel an admitted active run. |
| R04 | REQUIRED: Codex, Claude Code, Google Antigravity/Gemini and Mistral Vibe. Each is a capability-gated adapter; OpenCode and Cline not installable. No forced uniform model protocol. |
| R05 | REQUIRED: BYOK; personal provider credentials default, tenant-managed credentials optionally shared by owner/admin with explicit grants. Customer pays inference provider; no covert subscription reuse or platform-funded fallback. |
| R06 | GitHub App installs scoped repository access. Clone exact repository + SHA; present patch/diff, tests, logs. No autonomous push/merge/deploy; explicit action-specific human authorization. |
| R07 | Durable job receipts and event history, cancellation, timeout, quota exhaustion, client recovery; capability-aware checkpoint/resume without pretending memory snapshots always work. |
| R08 | User requests high-risk tool action; immutable approval request displayed on either device; no default approvals, timeout/denial stops effect. Notifications without source or credential payload. |
| R09 | Production isolation and operational controls: tenant RLS plus app checks, secrets broker, default-deny egress, metering, tenant/platform admission caps, revocation, audit, retention, backup/restore, security incidents. |
| R10 | No web app product UI or public terminal; HTTPS API + minimal OAuth browser callbacks / universal links only. Native login via system browser + PKCE, never embed provider credentials in client binary. |
| R11 | Maintainable production deploy: versioned immutable images, IaC, staging/prod separation, deployment gates, SLOs, alerting, recovery and customer export/delete. |
| R12 | Production-ready designs can be developed incrementally. No free-runtime promise; no spend or hosting without exact owner approval. |

## User journeys

1. Registration, email verification, personal workspace created atomically, create company workspace, invite verified email, accept one-time expiring invitation, change role, revoke.
2. Connect GitHub App with explicit repositories; connect own provider key using TLS; key verified and thereafter only masked metadata visible. Select repository/commit/runtime/model; UI shows capability, destination and max budget.
3. Create session, job accepted (202 receipt); disconnect on PC, work continues; mobile opens session and reads from event cursor; exercises server-side control, no dependency on client heartbeat.
4. Approval prompt: actor, action, scope, command/patch digest, expiry. Approve once from authenticated client; changed revision or permission invalidates approval; no side effect before authorization.
5. Agent completes tests, diff and checkpoint artifacts; user reviews, separately authorizes bounded commit/push if supported. Repo source of truth GitHub, no hidden publish.
6. Run killed or provider quota denied: user sees accurate interrupted/blocked state; safe checkpoint restore into fresh isolated sandbox of same session, explicit resume; no silent provider switch.
7. Customer export artifacts and session history, close workspace/delete subject to retention and documented backups; membership revocation immediately blocks API and effects, freezes active sessions until reconciled.

## Role matrix
OWNER (transfer ownership, deletion, quotas, shared credentials, integrations, invitations and role changes); ADMIN (delegated invites/members/project and scoped credential grants; cannot transfer/delete owner); MEMBER (create own session in allowed repo, use granted credentials, own session control); VIEWER optional after authorization matrix (read explicitly shared sessions only). Owner/admin do not automatically see personal raw secrets; owner can govern tenant metadata, retention and revoke access. Private sessions default; explicit session shares to members after repo-level access check. Service principals for worker and gateway distinct from human roles.

## Non-goals
General-purpose SaaS IDE, custom agent engine, self-built auth, always-on GPU farm, public shell endpoint, provider subscription harvesting, hosting other tenants inside shared plain Docker, automatic coding-agent delegation from AI OS, billing/resale of third-party inference, marketplace, chat/memory product, full offline desktop sync. No web product UI. No automatic integration of unrelated products or prior IDE/fork implementation. Release iOS/Android and desktop platforms staged, not simultaneous unless acceptance passed.

## Production definition
GA requires all R01–R12, published terms, supported runtime matrix, verified supplier contract + privacy/region rules, abuse handling, measured cost, owner launch approval. Unsupported provider modes remain disabled; if one of four required runtimes cannot be lawfully/reliably integrated, GA requirement remains blocked unless owner explicitly changes scope. SLOs and scenarios defined in operations/test documents are proposed initial thresholds.
