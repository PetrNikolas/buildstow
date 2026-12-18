# Evidence and proposed Architecture Decision Records — 17 Dec 2026

## G0 evidence update — 18 Dec 2026

[PET-584 evidence](g0-evidence.md) and [decision](g0-decision.md): **STOP / BLOCKED**, with Fargate eu-central-1 as proposed first staging candidate; no approved auth modes, versions, spend, or live test evidence. ADR-03/06/07/08/11 remain PROPOSED. Current candidate LiteLLM v1.114.1 and advisory-specific fixed versions are in the [compatibility matrix](g0-provider-compatibility.md); Frankfurt runner calculation in the [cost model](g0-cloud-cost-model.md). Independent review and owner-signature required on exact evidence.

## Decision register
All ADRs PROPOSED until owner review and relevant gate. Product owner hard requirements (native-only, independent session sandbox, multi-tenancy, BYOK, named agents and exclusions) accepted as inputs, not evidence of working software.

| ADR | Decision | Reconsider when |
|---|---|---|
| ADR-01 | API-first native clients, no web product UI; separate CP/EP | A client requirement changes explicitly |
| ADR-02 | PostgreSQL + modular monolith, outbox/SQS, no custom distributed scheduler | real load or reliability evidence |
| ADR-03 | Fargate standalone task per session baseline; E2B self-host/OpenSandbox comparative G0; single production driver | approved OSS security/TCO or sovereign requirement |
| ADR-04 | one exclusive sandbox per session, epoch-fenced replacement, external checkpoint, one live run | never relax tenant/session isolation; improve only physical recovery |
| ADR-05 | provider-agnostic runtime capability registry, Codex/Claude/Google Antigravity/Mistral; no OpenCode/Cline | explicit owner scope change |
| ADR-06 | BYOK personal/workspace grants, KMS, broker, scoped capability; no subscription reuse | documented supplier auth flow approved |
| ADR-07 | private LiteLLM inference path only, narrow policy, licensed features verified; native paths when necessary | compatibility/CVE/security or provider terms |
| ADR-08 | managed AWS EU candidate with CDK, multi-AZ, S3, RDS, ECR, SQS, identity; no K8s default | actual region, cost/operability, customer requirements |
| ADR-09 | GitHub App scope and effect broker; no direct git write from sandbox; no merge/deploy | reviewed approved effect use case |
| ADR-10 | durable event/replay and observed state, idempotency, leases, approvals | no weakening; performance tuning only |
| ADR-11 | admission/reservations, paid/verified compute entitlement for GA | owner commercial policy and actual cost |
| ADR-12 | retention/region/privacy/security launch gates, independent review | approved customer policy/contract changes |
| ADR-13 | Buildstow product boundary; no automatic integration of unrelated products; share future contract instead of duplicating service | explicit owner decision and interface evidence |

## Primary references
Evidence from current source docs and official repositories; observed 17.12.2026, not hands-on. Provider and security/terms claims require recheck when pinning/versioning; no license or GDPR legal conclusion. Vendor benchmarks not independently verified.

| ID | Source and material conclusion |
|---|---|
| S01 | [AWS Fargate isolation](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/security-fargate-ec2.html) — task hardware virtualization separation. |
| S02 | [ECS RunTask](https://docs.aws.amazon.com/AmazonECS/latest/APIReference/API_RunTask.html), [idempotency](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/ECS_Idempotency.html) — standalone tasks and idempotent client token. |
| S03 | [Fargate disk/security](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/security-fargate.html), [ephemeral disk](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/fargate-task-storage.html) — encrypted ephemeral, sizing. |
| S04 | [AWS pricing](https://aws.amazon.com/fargate/pricing/) — CPU/RAM/disk duration, no exact Frankfurt price asserted. |
| S05 | [E2B OSS](https://github.com/e2b-dev/E2B), [E2B org](https://github.com/e2b-dev) — Apache-2.0 stack claim, Terraform self-host choices. |
| S06 | [E2B Embed](https://e2b.dev/resources/introducing-e2b-embed), [pricing](https://e2b.dev/pricing) — deploy on controlled single machine; hosted Hobby one-time credit not free service. |
| S07 | [OpenSandbox](https://github.com/opensandbox-group/OpenSandbox), [license](https://github.com/opensandbox-group/OpenSandbox/blob/main/LICENSE) — AAIF Apache-2.0, Docker/K8s/Fast Sandbox options according to upstream. |
| S08 | [Kubernetes Agent Sandbox](https://agent-sandbox.sigs.k8s.io/docs/getting_started/), [scope/layers](https://agent-sandbox.sigs.k8s.io/docs/getting_started/scope-and-layering/) — CRD orchestrator, not actual isolation runtime. |
| S09 | [Agent Sandbox Kata](https://agent-sandbox.sigs.k8s.io/docs/guides/kata_containers/), [gVisor](https://agent-sandbox.sigs.k8s.io/docs/use-cases/gvisor-isolation/) — stronger runtime options. |
| S10 | [Modal isolation](https://modal.com/docs/guide/sandbox-security-and-isolation), [lifecycle](https://modal.com/docs/guide/sandbox-lifecycle), [outbound policy](https://modal.com/docs/guide/outbound-policies) — microVM vs gVisor, time limits, secret injection limitations. |
| S11 | [Modal pricing](https://modal.com/pricing), [region/residency](https://modal.com/docs/guide/data-residency), [budgets](https://modal.com/docs/guide/budgets) — recurring $30 compute allowance Starter as of research; region and budget separate. |
| S12 | [Daytona archived public core](https://github.com/daytonaio/daytona), [managed pricing](https://www.daytona.io/pricing) — private core since June 2026; no updates old public repo. |
| S13 | [Codex platform](https://developers.openai.com/blog/codex-as-a-platform) — App Server programmatic threads, turns, approvals. |
| S14 | [Sign in with ChatGPT](https://developers.openai.com/siwc/token-sharing-open-source) — open/local usage docs; paid/remote service interest form; not assumed entitlement. |
| S15 | [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview), [legal/auth terms](https://code.claude.com/docs/en/legal-and-compliance) — third-party hosted use conditions and restrictions on subscription token intermediation. |
| S16 | [Google consumer Code Assist deprecation](https://developers.google.com/gemini-code-assist/docs/deprecations/code-assist-individuals) — consumer Login with Google deprecated June 18, Antigravity migration. |
| S17 | [Antigravity CLI authenticate](https://antigravity.google/docs/install/), [CLI features](https://antigravity.google/docs/cli/features) — headless/API key and documented controls; verify machine-readable approvals. |
| S18 | [Antigravity SDK](https://antigravity.google/docs/sdk/overview/), [auth](https://antigravity.google/docs/sdk/authentication/) — Python Apache-2.0 alpha; Gemini/enterprise ADC/local auth. |
| S19 | [Antigravity Gemini API](https://antigravity.google/docs/gemini-api/), [plans](https://antigravity.google/docs/plans/), [FAQ](https://antigravity.google/docs/faq/) — paid API/enterprise routes differ; entitlement restrictions. |
| S20 | [Mistral Vibe CLI auth](https://docs.mistral.ai/vibe/code/cli/api-keys-profiles), [ACP integration](https://docs.mistral.ai/vibe/code/use-vibe-in-other-ides) — supported CLI/ACP and API key paths. |
| S21 | [ACP specifications](https://agentclientprotocol.com/) — version/capabilities negotiate, v2 preview at research; do not assume every agent supports resume or same tool permission semantics. |
| S22 | [GitHub App installation tokens](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-an-installation-access-token-for-a-github-app) — repo/permission scope and short expiry. |
| S23 | [LiteLLM tenancy](https://docs.litellm.ai/docs/proxy/identities_and_budgets), [virtual keys](https://docs.litellm.ai/docs/proxy/virtual_keys), [budgets](https://docs.litellm.ai/docs/proxy/budgets) — teams OSS, org/projects Enterprise per docs, budget scopes differ. |
| S24 | [LiteLLM supported endpoints](https://docs.litellm.ai/docs/supported_endpoints), [client setup](https://docs.litellm.ai/docs/proxy/client_setup/overview) — translation not guaranteed native behavior; upstream credentials separate. |
| S25 | [LiteLLM security advisories](https://github.com/BerriAI/litellm/security/advisories), [releases](https://github.com/BerriAI/litellm/releases), [production best practices](https://docs.litellm.ai/docs/proxy/prod) — Dec 16 advisories affecting auth and tenancy; Dec 17 release 1.113.6 is not proof every applicable issue fixed. |
| S26 | [LiteLLM logging](https://docs.litellm.ai/docs/proxy/logging) — operational telemetry vs content; configure server-side, test redaction. |
| S27 | [AWS Budgets](https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-managing-costs.html) — use alongside admission caps and monitor; validate delayed billing. |
| S28 | [SQS Standard queues](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues.html) — at-least-once delivery; idempotency required. |
| S29 | [Cognito OAuth authorize endpoint](https://docs.aws.amazon.com/cognito/latest/developerguide/authorization-endpoint.html) — validate native code+PKCE, issuer/scopes and MFA in chosen config. |

## Independent builder check disposition
Production platform/security reviewer raised seven material questions. Resolved as proposed defaults or mandatory gates, not proven behavior:
1. Credential + network paths per runtime: broker, scoped capability, deny native broad secrets, compatibility/terms and egress tests T09/T16–T20. Git read via broker, dependency read proxy.
2. Effects: trusted broker with exact approval digest and reauth, deny arbitrary push; T11/T14.
3. Session defaults and checkpoint: 60m run/4h epoch/5m idle/10m approval, checkpoint ≤5m where supported and honest INTERRUPTED; T08/T10/T12.
4. Membership revocation/ownership: stop/freeze affected user/grant and explicit reassignment/new session, T03/T13.
5. Trusted audit: runner events untrusted; lifecycle/usage/effects independently reconcile, T10/T14/T15/T28.
6. Compute entitlement, abuse/quotas and cost: public signup gated on billing/owner-approved allocation, T05/T15/T30.
7. Retention and residency: proposed exact defaults, legal/region/DPA verification required, T24/T27/T30.

Open owner decisions at handoff: project name and portfolio boundary; budget/account/region; runtime hosting and terms; actual customer retention/contract policy; compute entitlement/pricing/payment, production launch and support. No implementation/provisioning until exact relevant approvals. The design is plan-ready with these explicit gates, not production validated.
