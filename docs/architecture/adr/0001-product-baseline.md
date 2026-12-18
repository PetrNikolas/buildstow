# ADR 0001 — Buildstow production cloud execution product boundary

- Date: 2026-12-18
- Status: owner-selected product scope; technical implementation proposals pending G0 and PR review.
- Context: newly instantiated repository from the engineering template. Prior Paradev fork, embedded IDE, Spaces, CA1–CA5 and ADK/Mesh roadmap are superseded; archived Linear history remains unchanged.

## Decision
Buildstow is a multi-tenant native-client Cloud Agent Execution Platform. Independent execution after disconnect, registration and company workspace invitations/RBAC, one exclusive sandbox per session, user/client BYOK, Codex/Claude Code/Google Antigravity-Gemini/Mistral Vibe, no OpenCode or Cline, and no web product UI are scope requirements. Production design, not throwaway MVP. Private LiteLLM for compatible approved routes only.

The architecture proposal is in [v4 design](../../superpowers/specs/2026-12-17-cloud-agent-platform-design.md); [ADR register](../../research/11-evidence-adrs.md) distinguishes unresolved decisions. Retain the repository npm/CI/engineering governance; no implementation, provisioning, supplier account access, license choice or deployment authorized here.

## Consequences
- Linear project P-PET-16 / Engineering PET is the sole planned-work queue for this repo; historical issues do not block the new graph.
- Single production sandbox driver selected from Fargate baseline and reviewed alternatives. E2B/OpenSandbox adoption T31 separately optional.
- G0 feasibility, contractual permission, security and cost evidence precede implementation depending on those choices. G5 precedes GA.
- Product adapters are not authorization for the maintainer's agents or automated delegation.

## Reconsideration
Change requirements only on explicit owner decision; update ADR with measured supplier feasibility, isolated runtime tests, legal/security evidence and cost envelope.
