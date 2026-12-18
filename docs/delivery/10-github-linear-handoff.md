# Buildstow GitHub and Linear delivery handoff

Owner selected Buildstow and authorized documentation PR and planning issues 18 Dec 2026. Verified GitHub repository PetrNikolas/buildstow (new template instance), Linear project P-PET-16, Engineering (PET), human project lead. 29 prior-scope issues archived; old Paradev/IDE/Spaces/Mesh roadmap is superseded, not reactivated. This is not authorization for provisioning, implementation, secrets changes, deployment or self-approval.

## Source of truth
- GitHub: code, versioned technical specifications/ADRs, PR/CI and release evidence.
- Linear: product scope/decisions, planning/status, milestones, human work ownership; [ID mapping](09-linear-backlog.md) is a static handoff snapshot.
- Design baseline proposed; this PR does not establish actual deployed behavior. Required technical decisions remain gated.

## Delivery sequence
1. Owner reviews and merges the docs-only baseline through normal CI and independent review as appropriate. Do not treat PR submission as acceptance.
2. Select T00 in Linear. Verify exact repo/project, task, human assignee, Ready, empty Delegate, no trigger labels, approved evidence actions and explicit pickup. T00 is primarily read-only; any cloud/provider experiment requires specific owner consent, cost cap and synthetic fixtures.
3. Gate G0 records supplier/auth/license/privacy, driver, region, budget and security evidence. If any mandatory evidence missing, mark BLOCKED; no speculative deployment.
4. Proceed in dependency order through G1–G5 using [implementation plan](../superpowers/plans/2026-12-17-cloud-agent-platform-implementation.md). Use one human-accountable executor, Cursor primary, Manus explicit alternate; Codex principal architect and independent reviewer, read-only by default. No autonomous delegation or hidden fallback.
5. Every task has acceptance, relevant deterministic checks, exact-head PR evidence and independent review according to risk. Material fixes require re-verification. Human owner merges and authorizes separately any procurement, provisioning, release or production change.
6. T31 is optional and deferred; owner must approve adoption separately. Public GA only after all R01–R12, G5 evidence and explicit release approval.

## Still open
Provider hosting entitlement and compatibility, approved auth routes, sandbox implementation choice and measured cost, LiteLLM patch/license decision, identity provider, region, budgets and operational/legal commitments. No paid resources or actual customer keys/data assumed. No free-runtime promise.
