# G0 / T00 — Supplier and production feasibility evidence

**As of:** 2026-12-18 (Europe/Prague). **Issue:** [PET-584](https://linear.app/petr-nikolas-prokop/issue/PET-584/t00-supplier-architecture-and-production-feasibility-decision). **Repository baseline:** `125acba9ba9c751c120b1ee6799b038c25bfffdc`.

**Recommendation: STOP at G0 / BLOCKED; validate AWS ECS Fargate On-Demand in eu-central-1 first.** This is a proposed selection, not an accepted ADR, launch approval, or a claim that the service works. No cloud account, credentials, spend, external execution or provider usage was authorized (USD 0); no services were created and no model was invoked. Public documentation, release metadata, selected license texts and a public AWS calculator estimate were inspected. The local offline fixtures are illustrative contract tests only.

## Evidence package

| Artifact | Purpose |
|---|---|
| [Sandbox evaluation](g0-sandbox-evaluation.md) | Isolation, KVM, region, operational responsibilities, comparative decision and validation protocol |
| [Provider and gateway compatibility](g0-provider-compatibility.md) | Candidate versions, licenses, commercial auth, LiteLLM advisories, compatibility tests |
| [Cost and capacity model](g0-cloud-cost-model.md) | Observed Frankfurt rates, reproducible scenarios, OSS TCO and proposed bounded evaluation |
| [Proposed G0 decision](g0-decision.md) | Required owner decisions, independent review, STOP/GO criteria |
| [EvidenceDecision](g0-decision.json) | Machine-readable blocked decision, no approved modes or pins |
| [Offline fixtures](g0-fixtures/g0-decision.test.mjs) | Pure policy and cost checks; no infrastructure, dependencies, API calls or credentials |

## Evidence register

| Gate requirement | Evidence type | Disposition |
|---|---|---|
| Compare Fargate, E2B OSS, OpenSandbox | Public supplier docs/release and selected tag license evidence | DOCUMENTED; equivalent live isolation and HA untested |
| Region and physical boundary | AWS docs and Frankfurt calculator; OSS host prerequisites | CANDIDATE; no account quotas, actual AZ capacity, legal residency or deployed network evidence |
| Current releases/license | Public releases, license files and SDK docs | OBSERVED; not immutable binary/image digest, SBOM, licenses of bundled runtime or approval |
| Four provider routes | Supplier docs and terms, limitations enumerated | DOCUMENTED; no approved auth modes, no live tool/approval/resume proof |
| LiteLLM license and applicable security | Upstream tagged license and 10 December 16 advisories; 1.114.1 candidate | DOCUMENTED; complete dependency/SBOM, historical advisory sweep, regressions, signed digest and independent review pending |
| AWS calculator | Frankfurt Linux x86, 1,000 tasks/month × 60 minutes × 2 vCPU/4 GB/40 GB; USD 116.20/month runner only | OBSERVED; fixed/shared services are estimates, not quotes; account-specific limits and budget not approved |
| Synthetic policy and cost checks | Node built-in test runner, see verification in PR | OFFLINE ONLY; not provider compatibility, actual isolation or SLA proof |
| Independent security design review on exact PR SHA | Separate reviewer required | NOT RUN; implementer's self-check is not independent review |
| Owner project/account, region, caps and rights | No approval or account ID/terms evidence | BLOCKED |
| Live staging isolation/lifecycle/budget and provider pathways | Bounded protocol specified below | NOT RUN; requires explicit separately approved environment and usage |

## Priority risks (architecture-level, not observed vulnerabilities)

1. **Isolation is weaker than it looks if credentials travel with untrusted code.** A VM isolates tenants, not an agent subprocess from secrets located inside its own VM. Native runtime permission prompts are UX, not the security boundary. Broker long-lived keys outside sandbox; block modes requiring broad raw secrets unless a reviewed supported alternative exists.
2. **Ambiguous provisioning:** ECS provider idempotency is time-bounded; reconcile by resource identity and observation, retain reservation and block duplicate launch after unknown result. A timeout is not termination.
3. **Egress:** private ENI without public IP is insufficient. Verify DNS, IPv6, redirect, access to metadata and internal service denial, egress broker and allowed artifact paths before accepting untrusted code.
4. **Terms vs coding protocol:** a published API or open-source license does not convey remote commercial subscription rights. No silently changed credentials, proxying subscriptions, or cross-provider retry.
5. **Cost:** BYOK shifts model charges, not sandbox, observability or support cost. A budget alarm is not a hard spend ceiling. No free unlimited compute.
6. **Supply chain:** public version tags are evidence of release publication, not accepted pins. LiteLLM advisory-specific fixes do not prove all current risks resolved; optional features enlarge the attack surface.

Next gates stay dependency-blocked. T01/PET-585 and T25/PET-593 are not authorized by this package. The existing final architecture and scope are retained with provisional decisions made more precise. See [ADR register](11-evidence-adrs.md) and [implementation plan](../superpowers/plans/2026-12-17-cloud-agent-platform-implementation.md).
