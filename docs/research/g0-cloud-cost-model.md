# G0 cloud cost and capacity model — 2026-12-18

Amounts in USD excluding VAT, exchange rate, AI inference and labor unless noted. **No spend or account is authorized.** There is no sustainable zero-cost production assumption. All scenario ranges below are planning estimates, not commitments or guaranteed bills.

## Public AWS calculator observation

Opened [AWS Pricing Calculator — Fargate](https://calculator.aws/#/createCalculator/Fargate) on 2026-12-18; selected Europe (Frankfurt), Linux, x86, On Demand, 1000 tasks per month, duration 60 minutes, 2 vCPU, memory 4 GB, ephemeral storage 40 GB. Expanded calculation, observed $0 upfront and **$116.20 monthly for Fargate alone**. No account login, cloud resource or purchase. No saved share link was created. Reproduce in public calculator using these exact inputs.

| Charge | Rate USD per hour | 1,000 task-hours |
|---|---:|---:|
| vCPU | 0.04656 × 2 | 93.12 |
| Memory (calculator GB) | 0.00511 × 4 | 20.44 |
| Additional disk (40 minus included 20 GB) | 0.000132 × 20 | 2.64 |
| Total | **0.11620** | **116.20** |

Linux billing from image pull to termination, second-granularity with minimum 60 seconds. Price uses requested resources, even waiting for approval, idle or stalled; no GPU/AI tokens included. 4 vCPU/8 GB/40 GB profile would be $0.22976/h using same observed rates. [AWS official pricing](https://aws.amazon.com/fargate/pricing/). Do not apply EU price to other regions/architectures or assume discounts.

## Production scenario sensitivity

Raw hours below are **billed** runner hours. Add a separate 20% budgeting margin for uncertainty/price changes and extra capacity; do not count image pull a second time if already included in billed duration. Fixed/shared allowances are assumption ranges, not additional calculator quotes.

| Scenario | Runner hours/mo | Raw compute incl extra disk | With 20% reserve | Estimated fixed/shared | Total planning range |
|---|---:|---:|---:|---:|---:|
| Internal cohort | 150 | 17.43 | 20.92 | 150–350 | 170.92–370.92 |
| 100 × 10h | 1000 | 116.20 | 139.44 | 200–550 | 339.44–689.44 |
| 500 × 20h | 10000 | 1162.00 | 1394.40 | 400–1000 | 1794.40–2394.40 |

At 100 users and 10 billed hours each, raw compute $1.162/user, blended estimate $3.39–6.89/user before AI/provider charges, tax, support and labor; not a customer price. 20 concurrent runners for 4h could accrue $9.296 before reserve and fixed/traffic. Platform quotas must include aggregate hours and max active deadline, not just concurrent jobs.

### Shared/control-plane allowance worksheet (small cohort)

| Provisioned item | Assumed allowance USD/mo | Cost drivers to quote |
|---|---:|---|
| Multi-AZ CP/worker compute | 25–70 | two small service tasks, event worker, actual autoscale min and runtime |
| Managed PostgreSQL Multi-AZ/backup | 60–130 | instance class, redundancy, storage, backup, I/O |
| Public API ALB/TLS and IPv4 | 20–40 | ALB hours, LCU, public IP count |
| Private egress/network | 25–65 | NAT or VPC endpoints per AZ, DNS Firewall, transfer GB; no unrestricted runner NAT; estimate depends on selected topology |
| Object storage/registry, queue, KMS/secret storage, audit/logs, identity/email | 20–45 | artifacts and retained logs, request counts, images, user signups/MFA/mail |
| **Total allowance** | **150–350** | no account-specific quote or capacity verification |

The range is not a floor or upper bound; multi-AZ endpoints or network controls can exceed it. Before paid provision use the same public calculator for *each selected service* with concrete configs in eu-central-1, record exports/timestamp and separately approve worst case. Sources: [RDS PostgreSQL pricing](https://aws.amazon.com/rds/postgresql/pricing/), [ALB pricing](https://aws.amazon.com/elasticloadbalancing/pricing/), [VPC pricing](https://aws.amazon.com/vpc/pricing/), [NAT pricing guidance](https://docs.aws.amazon.com/vpc/latest/userguide/nat-gateway-pricing.html). Data transfer, log storms, retained snapshots, external support/security review, engineering and incident work may dominate. AWS Budgets is delayed monitoring, not a hard guarantee against charges.

## Alternative economics

E2B public pricing: 2 vCPU $0.000028/s and 4 GiB $0.000018/s => **$0.1656/h before chargeable disk and subscription**. Hobby one-time $100 credit (possible verification fee; session duration/concurrency limits); not a recurring usable free capacity entitlement. Pro paid base plus usage. Verify disk and region/plan before comparison; unlike Fargate 40 GB, this is CPU/RAM only. [E2B pricing](https://e2b.dev/pricing). Modal Starter advertises $30 monthly compute allowance; actual VM usage/reservation, supported region and quotas need review; never promise production on free allowance. [Modal pricing](https://modal.com/pricing), [sandbox resources](https://modal.com/docs/guide/sandbox-resources). Preview Cloud Run sandbox economics not measured.

Self-host E2B/OpenSandbox software licenses do not pay for KVM nodes, redundant fleet/control services, image/backup/egress, support and engineer time. Sensitivity, **hypothetical** comparable incremental execution fleet:
- Fixed hosts + networking + storage $350/month; 8 ops hours/month at illustrative $75/h = $600; $100 incident allowance => $1,050 incremental/month.
- Shared application costs omitted on both sides; no hardware SKU/quote, capacity or performance equivalence asserted.
- Managed raw runner break-even at $1,050 / $0.1162 = ~9,036 billed hours/month, only if OSS has enough equivalent peak performance and capacity. A 20% advantage requires at least ~11,296 h/month on those assumptions. Measure utilization and HA before comparing; recompute at real costs and refresh prices. A fleet may need extra nodes long before these hours; do not migrate using this arithmetic alone.
- Reevaluate after 30 days measured utilization if >20% conservative net annual TCO savings or validated required sovereignty/capability. No self-host migration solely for OSS licensing.

## Proposed validation envelope (NOT APPROVED)

Recommend 1 isolated account/workload with no production users, explicit owner approval for maximum total out-of-pocket **USD 100**, 48-hour wall clock window, 4 concurrent tasks maximum, total 20 billed runner-hours maximum, explicit approved network/data/log and shared service caps, no paid inference in first phase. At observed runner rate, 20h costs $2.324 before reserve; cannot guarantee entire experiment under $100 without an account-specific actual estimate, resource inventory, bounded quotas and teardown. No resources created before approval. If full quote exceeds ceiling, reduce experiment or STOP; don't silently exceed or open broad cloud access. Owner selects exact account, billing currency, role scope, service quotas, start/end, cleanup owner and actual cap; customer provider test budget and account owner separately approve before real calls.

Reserve max time × upper price and separate variable envelope before launch; deduplicate idempotency key before second reservation; reject new starts after cap/deadline; unknown stop retains reservation until confirmed and reconciled; reconcile cloud inventory and bills, stop/notify on anomaly, no automatic top-up. Separate alerts and provider/model budgets. No registration automatically grants compute. Public production pricing/entitlement, tax/terms and support stay unapproved.
