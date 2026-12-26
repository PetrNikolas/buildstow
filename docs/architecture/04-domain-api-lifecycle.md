# Domain model, durable lifecycle, API and clients

## Domain / schema
UUIDv7 IDs; workspace_id non-null for tenant data. All cross-tenant relational references composite (workspace_id,id), unique indexes, immutable scope. User identity maps (issuer, subject) uniquely; verified email only for invitation acceptance. No trusted tenant header from client. Tenant context set transaction-locally after verified membership, not connection-global; DB migration/admin role separate. Service role accesses only explicitly scoped data via restricted stored/query ports; internal operational cross-tenant sweeper processes opaque IDs, not customer code.

| Table | Important fields / constraints |
|---|---|
| users | id, issuer, subject, verified_email, state |
| workspaces | id, kind PERSONAL/COMPANY, owner_user_id, state, policy_version, quota_policy |
| memberships | workspace_id, user_id, role, version, status; unique pair |
| invitations | workspace_id, token_hash, email, role, expires_at, accepted_at, inviter; unique token, consume once |
| projects / repo_connections | workspace_id, project_id, provider installation id, immutable repo ID, allowed refs, access version |
| credential_bindings | workspace_id, credential_id, owner/scope, provider, key_version, ciphertext_ref, allowed_grants, status |
| agent_profiles | workspace_id, runtime_id, version, capability manifest reference, selected approved model/template policy |
| sessions | workspace_id, session_id, project/repo_id, base_sha, owner, profile_version, credential_id/version, state, latest_checkpoint_id, env_epoch, revision, share policy |
| environments | workspace_id, session_id, env_id, epoch, provider_ref, deadline, fence, observed status; live partial unique (ws,session) |
| runs | workspace_id, session_id, run_id, state, revision, deadline, actor, prompt_ref; partial unique active states per session |
| run_events | ws, session_id, run_id, seq, revision, kind, occurred_at, producer, idempotency digest, redacted payload |
| approvals | ws, session_id, run_id, request_id, action, scope/digest, expected SHA, policy_version, expires, decision, actor |
| checkpoints/artifacts | ws, session_id, run_id, epoch, storage key, manifest digest, size, state, retention_until |
| command_receipts | ws, actor/principal, idempotency key, payload_hash, result ref, status |
| outbox | ws, event_id, aggregate, command kind, payload ref, created, delivered_at, lease/fence |
| effect_receipts | ws, run/request/effect id, bound digest, outcome, external ref, status |
| reservations / usage | ws, owner, session/run, reserved ceiling, currency/meter, actual estimate, provider ref, state; append-only ledger |
| audit | ws, actor/principal, action, digest, timestamp, outcome, reason, request id, source/correlation, integrity metadata |
| deletion_tombstones | ws/resource opaque id, timestamp, revoke marker, purge_due; retained outside restored old snapshot per policy |

Private session content default visible to owner and explicitly authorized collaborators with repo access, not all workspace admins. Admin can revoke metadata/access/stop without reading secret or content. Invite token hash, 72h proposed expiry, exact verified email, role cannot exceed inviter's authority; last OWNER cannot be removed, ownership transfer by re-authenticated explicit confirmation. API role matrix in product. Removing membership/credential/repo grant -> revision increments, new access denied immediately, revoke live leases; active sessions associated with revoked grant/owner cancel/freeze and reconcile; collaborators do not silently take over; explicit authorized new session/ownership transfer + credential selection only after review. Shared credentials are separate grants; creator's revocation must not equate to loss of workspace-owned credential, but affected user's active session still stops.

## State machine

Session: NEW -> PROVISIONING -> READY -> PAUSING -> PAUSED -> PROVISIONING (epoch++) -> READY; READY -> CLOSING -> CLOSED; any active -> BLOCKED / INTERRUPTED / FAILED; explicitly resume only after reconciliation; CLOSED terminal. Run: QUEUED -> PROVISIONING -> RUNNING -> WAITING_APPROVAL -> RUNNING; RUNNING -> COMPLETED / FAILED / INTERRUPTED / BLOCKED / TIMED_OUT; active -> CANCELLING -> CANCELLED, or STOP_UNCONFIRMED escalated. Terminal run immutable; resume/continue creates new run in same session and increment command revision. Awaiting approval deadline ≤10m and not beyond run/session deadline; expire to BLOCKED or INTERRUPTED, not approve. Session READY may keep exclusive sandbox during idle grace, then PAUSED, not a forever compute process. "Disconnected" purely client UI status. Effect states PROPOSED -> AUTHORIZED -> IN_FLIGHT -> SUCCEEDED/FAILED/UNKNOWN; UNKNOWN needs reconciliation and human decision. Never automatic replay external effect.

```mermaid
sequenceDiagram
  participant C as Native client
  participant A as API
  participant D as PostgreSQL
  participant Q as Outbox/SQS
  participant W as Worker
  participant S as Session sandbox
  C->>A: POST session/run + idempotency key
  A->>D: transaction auth+reservation+receipt+outbox
  A-->>C: 202 + runId/revision
  D->>Q: relay durable outbox
  Q->>W: at-least-once delivery
  W->>D: fenced lease + env epoch
  W->>S: provision exact session (idempotent)
  S->>A: scoped callback heartbeat/events
  A->>D: validate scope + persist event
  Note over C,S: PC/mobile can disconnect
  C->>A: GET events after seq (other device)
  A-->>C: committed replay + live SSE
  S->>A: approval request / checkpoint
  A->>D: durable request state
  C->>A: approve exact digest or deny
  A->>D: authorization + one-time result
  W->>S: approved bounded continuation
  S->>A: artifact checkpoint + final observation
  W->>D: reconcile provider status, final state and usage
```

## REST v1 and DTOs (proposal)
OpenAPI generated from schemas; errors stable {code,requestId,message,retryable}, never leak other tenant identifiers. OAuth access token per native user; Authorization Bearer, issuer/audience/sig/expiry + current membership check. Native callback uses state/nonce/PKCE S256 and app claimed links, only authentication web page. Mutation requires Idempotency-Key for commands, If-Match revision for approval/cancel/config/grants where relevant; 409 for conflicting content, 412 stale revision, 429 quotas, 422 unsupported capability, 503 temporary infrastructure. API paths below relative /v1 unless internal. Unauthenticated 401.

| Route | Request / response |
|---|---|
| GET /me, GET /workspaces | identity/memberships, policy summary |
| POST /workspaces | {name,kind:COMPANY} -> workspace; personal auto-creation idempotent |
| POST /workspaces/{w}/invitations | {email,role} -> invitation metadata; no raw token in logs; send only authorized invite |
| POST /invitations/accept | {token} verified account -> membership |
| PATCH /workspaces/{w}/members/{u} | {role/status,expectedVersion} |
| POST /workspaces/{w}/repo-connections | installation/repo IDs via verified GitHub callback; GET list |
| POST /workspaces/{w}/credentials | {provider,scope,secret,endpointId?} -> masked metadata; write-only secret |
| POST /workspaces/{w}/credentials/{c}/validate, /rotate, /revoke | scoped result/status; validate incurs possible paid API call only explicit user action; no echo |
| GET /runtime-capabilities | approved pair matrix, versions, auth, limits and blocked reason |
| POST /workspaces/{w}/sessions | {repoId,baseSHA,agentProfileId,credentialId,mode,limitProfileId} -> 201 logical session NEW; verify all scopes; no compute until first POST run |
| POST /workspaces/{w}/sessions/{s}/runs | {prompt,expectedRevision} -> 202 run, reserve compute |
| GET /workspaces/{w}/sessions/{s} | authorized status + revision + checkpoint ref |
| GET /workspaces/{w}/sessions/{s}/events?after=SEQ | SSE replay ordered by committed seq + live, Last-Event-ID; cursor expiry 410 + authorized snapshot |
| POST /workspaces/{w}/sessions/{s}/runs/{r}/cancel | reason, revision -> 202 cancel requested, separate confirmed status |
| POST /workspaces/{w}/sessions/{s}/pause, /resume, /close | state, revision; resume starts explicit new run if needed |
| POST /workspaces/{w}/sessions/{s}/approvals/{a}/decide | decision, exact digest, expected revision+SHA+policy, step-up for high risk -> one-time receipt |
| GET /workspaces/{w}/sessions/{s}/artifacts | authorized metadata; GET /artifacts/{id}/content -> short-lived exact-object redirect or broker stream |
| POST /workspaces/{w}/sessions/{s}/effects | exact reviewed patch/ref action, digest/approval -> 202 effect, no direct agent Git write |
| GET /workspaces/{w}/usage, /audit | scoped ledger and paginated metadata |
| POST /workspaces/{w}/export, /deletion-requests | explicit owner action, revision, async receipt; retention explained |
| POST /internal/runner/bootstrap | one-time capability -> scoped session access, bound epoch and task id; no AWS credentials |
| POST /internal/runner/events, /heartbeat, /checkpoint | session/epoch capability, sequence + digest; body max, schema and ownership, replay protection |
| POST /internal/runner/poll | pull authorized work/approval/cancel commands, no public arbitrary terminal |

Product routes require HTTPS and rate limiting; internal callback endpoint separate network/audience or authenticated gateway, endpoint auth not credentials sent in job env. Push notifications carry opaque session/approval ID and generic text; opening deep link performs fresh auth + membership. No token/source content or credentials in APNs/FCM payload.

Events: envelope {eventId,workspaceId,sessionId,runId,environmentEpoch,seq,kind,occurredAt,producer,revision,payload}. Kinds status.changed, assistant.delta, tool.requested, tool.result.redacted, approval.requested/decided/expired, artifact.available, checkpoint.confirmed, usage.observed, warning, run.terminal. Server stamps trusted seq and times; allocate seq transactionally under aggregate lock and expose only committed events, no gap on late commit. Persist bounded chunks, max payload 64KiB, cap log/output, no raw secret. Trusted producer "control" vs untrusted "runner" vs "provider" observation; runner assertion does not itself prove billing, job status, test exit, or external effects. Verify effect receipts provider response + repo SHA, lifecycle provider describe, usage cloud meters, and independently validate tests/log artifact before review. Dedup using eventId+payload hash/epoch; stale epoch rejected, no stale update to terminal state. SSE heartbeat independent of execution heartbeat; reconnect polls snapshot high-watermark then replay. Never assume HTTP stream stays alive.

## Command and worker durability
Single PostgreSQL transaction creates receipt, reservation, status and outbox row. Outbox publisher at-least-once to SQS Standard; receiver lease and compare-and-set on aggregate revision. Unique command id and persisted effect receipt, process duplicate without relaunching. Claim job with fencing token (lease e.g. 30s heartbeat 10s; expiry ≠ proof old work dead). Unknown provision outcome reconcile provider tags/idempotency token; admission reservation held until proven terminated; no new epoch until old stopped. DLQ contains command IDs only; manual replay after classification. Outbox polling and reconcile on startup + periodically (30s suggested), provider events hints; periodic sweeper no separate portfolio scheduler. SQS long poll, bounded retries with jitter, no side effects on ambiguous outcome. Checkpoint upload staging then verify digest/bytes and commit DB atomically; orphan purge by policy, never issue public bucket/list access. Validate snapshot ownership before restore.

## Client scope
Desktop is the existing Buildstow app (Tauri 2, React+TS) in its own repository, which generates Rust types from the versioned OpenAPI contract ([ADR 0002](adr/0002-desktop-client-repository.md)); Expo RN mobile (iOS/Android) uses the shared typed OpenAPI client, generated API models, secure token storage (Keychain/Keystore/OS credential store, no local cleartext), desktop OS updater code signing and mobile app-store review; no raw provider keys cached after submission. Device switch, multi-session status list, project/provider settings, output/diff/test/log view, approval and cancel, invitations/account admin. Desktop capability-gated links, mobile slim review UX; no arbitrary public terminal or full IDE. Refresh tokens rotated by IdP, logout revokes device session not running detached agent (explicit cancel optional). Accessibility, large diff pagination, event truncation notices, offline cached metadata only (no offline mutation assumption), session continues if both apps closed. Notification delivery best effort; missed notification recover through GET. High-impact approvals require step-up and signed revision.
