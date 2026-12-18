# G0 decision record — PET-584 / 2026-12-18

**Decision: STOP / BLOCKED.** Recommend ECS Fargate standalone On-Demand in eu-central-1 for separately authorized evidence collection, Linux x86, platform 1.4.0 candidate, 2 vCPU/4 GB/40 GB. This decision prevents downstream implementation from relying on an unapproved supplier or unsupported auth. It is not a permanent rejection of Buildstow. Decision owner Nikolas; executor Codex; independent security reviewer pending. Review exact PR commit and subsequent changed SHA, not this document's prose alone.

**Rationale:** paper research favors managed hardware isolation and a single driver, less operator burden and reasonable metered compute. E2B is first OSS comparator, OpenSandbox second; alternative drivers are not launched automatically. Google Cloud Run sandboxes Preview is an emerging managed challenger, not GA baseline. Maintain existing native-only product surface, independent background work, tenant/workspace RBAC, per-session sandbox and BYOK scope. No OpenCode/Cline. No guarantee of free production and no mandatory GPU. Private LiteLLM optional, disable unapproved routes.

## Required gate evidence before GO

| Item | Owner / verifier | Current state / acceptance |
|---|---|---|
| Exact account, region, cap and approved scoped role | Nikolas | NOT APPROVED. Confirm staging project/account separately, EU region, budget including fixed charges, 48h expiry, cleanup owner and feature constraints. |
| Full fixed/shared quote, authorized spend and resource limits | Nikolas + operator | Runner pricing observed; extra shared service quote and actual account quotas missing. Proposed validation <=USD 100, <=20 billed task-hours, <=4 active tasks; only after approval and quote. Initial allowed spend USD 0. |
| Isolation & lifecycle narrow staging evidence | Executor plus independent security reviewer | NOT RUN. Synthetic repository/two tenants and distinct sessions; negative boundaries, lifecycle/unknown outcome, quota and clean teardown in exact config. |
| Runtime/auth license and commercial use | Nikolas/provider/counsel | OBSERVED docs only. Exact terms/DPA/data route and immutable runtime artifacts; supported secure BYOK, direct end-user billing. Approve all four offered modes or obtain explicit scope change. No subscription credential proxy or silent failover. |
| LiteLLM artifact and security | Independent reviewer + executor | Ten advisory mappings recorded, root license checked; open digest, full dependency/CVE/SBOM, narrow config and regression tests. Decide approved native vs compatible private gateway mode. |
| Independent architecture review | Separate suitable human/reviewer | PENDING on exact SHA; no approval by author; material changes require review again. |
| Signed decision | Nikolas | GO only if all mandatory evidence proven and owner signs new record/accepted ADR; otherwise STOP. |

### Requested owner choice

Recommend authorize **only** the next bounded staging feasibility phase once a full quote and role scope are provided; no standing approval, provider accounts, contracts or deployment. Owner must explicitly approve exact account/region, total cap, time window, resource quotas, permitted actions and separate provider budget or keep tests synthetic. Do not paste credentials/account IDs into public PR. Use existing secure account and role mechanism. Recommend conditional Fargate selection, optional later OSS measurement and no current spend. If a legal route cannot satisfy security, require written supported alternative or revise product scope explicitly.

### Evidence contract

[g0-decision.json](g0-decision.json) is machine-readable evidence for T00, not an application config. `driver` and `region` name the proposed candidate, while `driverApproved=false`, `approvedAuthModes=[]`, `versionPins={}`, `costEnvelope.approved=false` and `decision=BLOCKED` explicitly prevent use as approved parameters. Observed versions are not pins. Update on fresh proof/new PR; record immutable evidence links privately where necessary. No automatic action from JSON, no issue dispatch, no merge or deployment. T01 and T25 remain blocked.
