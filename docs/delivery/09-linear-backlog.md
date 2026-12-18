# Buildstow — Linear implementation backlog and ID mapping

32 work packages ordered by dependency rather than numeric ID; T31 optional. IDs are local planning references, **not Linear identifiers**. Owner authorized all 32 work packages on 18 Dec 2026; the exact Buildstow project and Engineering team were verified. No Delegate. Priority P0 = critical gate, P1 = required, P3 = explicitly deferred optional. Do not use Ready status until dependencies and canonical verification; initial live status Backlog.

| ID | Gate | Priority | Title | Depends on | Effort (days, estimate) |
|---|---|---|---|---|---|
| T00 | G0 | P0 | Supplier, architecture and production feasibility decision | — | 3–6 |
| T01 | G1 | P1 | Repository, contracts, CI and pinned supply chain | T00 | 2–3 |
| T02 | G1 | P1 | Native identity and registration | T01 | 2–4 |
| T03 | G1 | P0 | Workspace tenancy, RBAC and invitation lifecycle | T02 | 4–6 |
| T04 | G1 | P1 | GitHub App read connection and verified source identity | T03 | 3–4 |
| T05 | G1 | P1 | Registration abuse, quota policy and entitlement | T03 | 2–3 |
| T06 | G1 | P0 | BYOK credential vault and scoped broker | T03 | 4–6 |
| T15 | G1 | P0 | Atomic resource reservation and cost ledger | T05, T06 | 3–5 |
| T07 | G2 | P0 | Durable commands, outbox, SQS and lease fencing | T03, T15 | 4–6 |
| T25 | G2 | P1 | Production AWS IaC and isolated staging foundation | T00, T01, T02, T06, T07, T15 | 5–8 |
| T08 | G2 | P0 | Exclusive sandbox driver and runner bootstrap | T07, T25 | 4–6 |
| T09 | G2 | P0 | Sandbox egress policy and scoped artifact/dependency broker | T04, T06, T08, T25 | 4–7 |
| T10 | G2 | P0 | Detached session lifecycle and reconciliation | T07, T08, T09, T15 | 5–8 |
| T11 | G2 | P0 | Durable approvals and high-risk action policy | T10, T03 | 3–4 |
| T12 | G2 | P1 | Checkpoint, artifact validation, pause and restore | T10, T09 | 4–6 |
| T13 | G2 | P0 | Revocation propagation and cancellation | T03, T06, T10, T11, T12 | 3–4 |
| T14 | G2 | P1 | Trusted GitHub effect broker and review artifacts | T04, T11, T12, T13 | 3–5 |
| T18 | G3 | P0 | Private LiteLLM gateway and credential policy | T06, T09, T13, T15 | 4–7 |
| T16 | G3 | P1 | Codex App Server adapter | T10, T11, T12, T13, T18 | 4–6 |
| T17 | G3 | P1 | Claude Code Agent SDK adapter | T10, T11, T12, T13, T18 | 4–6 |
| T19 | G3 | P1 | Google Antigravity/Gemini adapter | T10, T11, T12, T13, T18 | 5–8 |
| T20 | G3 | P1 | Mistral Vibe adapter | T10, T11, T12, T13, T18 | 3–5 |
| T21 | G4 | P1 | Generated REST client, replay and native auth | T10, T11, T13, T14, T16, T17, T19, T20 | 3–4 |
| T22 | G4 | P1 | Desktop native client | T21 | 5–8 |
| T23 | G4 | P1 | Mobile native client and notifications | T21 | 5–8 |
| T24 | G5 | P1 | Tenant retention, export and deletion restore protection | T12, T13 | 3–5 |
| T28 | G5 | P1 | Trustworthy audit, telemetry and alerting | T10, T14, T15, T18, T25 | 3–5 |
| T29 | G5 | P1 | Recovery, deployment rollback and incident drills | T24, T25, T28 | 4–6 |
| T26 | G5 | P1 | Capacity, abuse and cost-load validation | T05, T10, T15, T18, T22, T23, T24, T28 | 3–5 |
| T27 | G5 | P0 | Independent security review and supplier/privacy gate | T09, T13, T14, T16, T17, T18, T19, T20, T24, T26, T28, T29 | 4–8 |
| T30 | G5 | P0 | Production launch and commercial readiness | T22, T23, T26, T27, T29 | 2–4 |
| T31 | OPTIONAL | P3 | OSS driver production adoption decision and implementation | T08, T09, T10, T12, T26, T27 | 5–12+ |

Detailed testable tasks and exact file contracts: [Implementation plan](../superpowers/plans/2026-12-17-cloud-agent-platform-implementation.md). [Machine-readable backlog](linear-backlog.json) includes dependencies, acceptance, contracts and file paths; not an automated import script. Task contracts are planning inputs, not evidence of implementation. Human assignee deliberately unset pending owner selection; consult live Linear for current status and relations. The mapping below is a point-in-time identifier cross-reference, not a duplicate queue or import instruction.

## Milestone exit
G0 technical/financial/legal decision; G1 tenancy and safe credentials; G2 isolated/durable execution; G3 adapters/gateway; G4 native interaction; G5 independent production readiness; T31 optional separate ADR. G0 before production infrastructure; G5 before public registration or GA.

## Linear identifier cross-reference (18 Dec 2026)

Project P-PET-16 · team Engineering (PET). All 32 issues created as Backlog, without assignee/Delegate. T31 is optional; no funding or execution authorized.

| Work package | Linear issue | Gate |
|---|---|---|
| T00 | PET-584 | G0 |
| T01 | PET-585 | G1 |
| T02 | PET-586 | G1 |
| T03 | PET-587 | G1 |
| T04 | PET-588 | G1 |
| T05 | PET-590 | G1 |
| T06 | PET-589 | G1 |
| T15 | PET-591 | G1 |
| T07 | PET-592 | G2 |
| T25 | PET-593 | G2 |
| T08 | PET-594 | G2 |
| T09 | PET-595 | G2 |
| T10 | PET-596 | G2 |
| T11 | PET-598 | G2 |
| T12 | PET-597 | G2 |
| T13 | PET-599 | G2 |
| T14 | PET-600 | G2 |
| T18 | PET-602 | G3 |
| T16 | PET-603 | G3 |
| T17 | PET-605 | G3 |
| T19 | PET-606 | G3 |
| T20 | PET-604 | G3 |
| T21 | PET-608 | G4 |
| T22 | PET-611 | G4 |
| T23 | PET-609 | G4 |
| T24 | PET-601 | G5 |
| T28 | PET-607 | G5 |
| T29 | PET-610 | G5 |
| T26 | PET-612 | G5 |
| T27 | PET-613 | G5 |
| T30 | PET-615 | G5 |
| T31 | PET-614 | OPTIONAL |
