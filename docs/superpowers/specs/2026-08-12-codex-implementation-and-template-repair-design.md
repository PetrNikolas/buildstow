> **COMPLETED.** Implemented. This remains the current Superpowers specification for the template.

# Codex Implementation Separation and Template Repair Design

- Status: Approved
- Date: 2026-08-12
- Owner: Nikolas
- Supersedes for active repository governance:
  `docs/superpowers/specs/2026-08-06-jules-linear-codex-review-template-design.md`

## Decision

The template will support three explicit implementation lanes while enforcing one universal invariant: the implementer
and the final independent reviewer must be different agents or people.

1. Actionable Linear work is implemented by Jules and may be independently reviewed by Codex.
2. Local work assigned to Antigravity is implemented by Nikolas with Antigravity and may be independently reviewed by
   Codex.
3. Work explicitly assigned to Codex may be implemented by Codex, but its final independent review must be performed by a
   different agent or a human.

Codex may apply findings produced by its independent reviewer. After any material review fix, deterministic verification
must be rerun and the updated diff must return to an independent reviewer. Codex's own inspection and deterministic
verification are required implementation evidence but never count as independent review of Codex-authored changes.

Nikolas remains the sole decision-maker for merge, deployment, publication, secrets, permissions, repository settings,
billing, and production actions.

## Problem

The active repository contract currently treats Codex as reviewer-only. That prevents Nikolas from explicitly assigning
implementation work to Codex even when Codex is the appropriate executor. A minimal exception in one file would leave the
same restriction and conflicting ownership statements across contribution guidance, Task Contracts, PR provenance,
maintainer documentation, generated bridge text, and customization checklists.

The repository also contains independently reproducible governance and CI defects:

- `scripts/validate-template.sh` rejects policy text that says the legacy approval comment is not required because the
  validator performs a context-free literal match;
- `.github/workflows/dependency-audit.yml` masks audit failures and uploads the text report before creating it;
- `.github/workflows/nightly-ci.yml` tests Node 18 and 20 while `.nvmrc` declares Node 24.18.0;
- active documentation contains obsolete `R2/R3`, CodeQL, CodeRabbit, Macroscope, Dependabot, and Codex reviewer-only
  statements that conflict with current policy;
- `MANIFEST.md` does not match the current non-`.git` file tree;
- the expanded README truthfully records these failures but must be updated after the repairs are verified.

## Approaches considered

### Minimal Codex exception

Add one sentence allowing explicitly assigned Codex implementation while retaining the two-lane and reviewer-only model
elsewhere. This produces the smallest immediate diff but leaves ambiguous provenance, review ownership, fix ownership,
and fallback behavior. Rejected because the resulting contract would remain internally inconsistent.

### Fully generic executor/reviewer model

Replace named lanes with a generic rule allowing any approved executor as long as the reviewer differs. This is compact
and extensible, but it removes useful operational clarity around the existing Linear/Jules bridge and the maintainer's
normal local workflow. Rejected because tool-agnostic invariants and explicit current ownership can coexist.

### Three explicit lanes plus a universal separation invariant — selected

Keep the established Linear/Jules and local/Antigravity lanes, add an explicit Codex lane, and apply the same
implementer-versus-reviewer invariant to all work. This is more documentation work than a narrow exception, but produces
clear routing, provenance, review-fix ownership, and fail-closed behavior without introducing a new service or automation.

## Execution and review contract

### Actionable Linear lane

```text
Nikolas selects ready Linear issue -> disabled bridge when repository-onboarded -> GitHub issue
-> Jules implementation -> deterministic CI -> Codex, another suitable agent, or independent human review
-> Jules fixes -> repeated independent review when material -> Nikolas merge decision
```

The bridge remains specific to Jules. It never routes work to Codex or Antigravity.

### Local Antigravity lane

```text
GitHub/local Task Contract -> Nikolas + Antigravity implementation -> deterministic CI
-> Codex, another suitable agent, or independent human review -> local fixes
-> repeated independent review when material -> Nikolas merge decision
```

### Explicit Codex lane

```text
Explicit GitHub/local task assignment -> Codex implementation -> deterministic CI
-> different agent or human review -> Codex fixes
-> repeated independent review when material -> Nikolas merge decision
```

Codex may not infer implementation ownership from an unassigned backlog, a review request, a failing check, or an
actionable Linear issue owned by Jules. Codex implementation requires an explicit task assignment from Nikolas. A task
already assigned to Jules or Antigravity must not gain a parallel Codex executor.

### Review identity and failure handling

- `executor` accepts `jules`, `antigravity`, `codex`, or `human`; every material co-implementer must also be disclosed.
- The final independent `reviewer` must not identify the executor or any material co-implementer.
- When Codex is executor, `reviewer: codex` is invalid.
- When Codex implements review fixes, the previous approval is stale until the independent reviewer checks the updated
  diff.
- Reviewer unavailability must be recorded. It does not authorize self-review, weaker deterministic checks, automatic
  merge, or silent completion.
- Nikolas may perform the independent human review only when he did not materially implement the change; otherwise he
  appoints another suitable agent or human. His manual merge decision remains separate from independent review.

## Linear to Jules bridge preservation

The Linear -> Jules bridge remains included and disabled:

```text
.github/workflows/linear-jules-bridge.yml.disabled
```

The active `.github/workflows/linear-jules-bridge.yml` must remain absent, and the disabled starter must retain
`TEMPLATE_DISABLED_UNTIL_REPOSITORY_ONBOARDING`. The bridge's readiness, repository mapping, Task Contract validation,
deduplication marker, backlink-before-dispatch ordering, least-privilege permissions, and unit-tested behavior remain
unchanged.

Generated issue text may be clarified to say that Codex reviews Jules work in this lane. It must not claim that Codex is
globally prohibited from implementation.

## Repository repair design

### Governance language and validation

Active policy will state that no separate approval comment is required without retaining the obsolete literal command.
The validator will continue rejecting reintroduction of that legacy command, but its error will describe the real
contract: active policy must neither require nor mention the obsolete mechanism.

Active repository documentation will use impact-based controls instead of undefined `R2/R3` terminology. Historical
approved specifications and plans remain unchanged as audit history; this specification supersedes their reviewer-only
decision for active governance.

### Dependency automation ownership

The template does not commit a routine dependency-update configuration. GitHub-native vulnerability alerts or security-
update settings remain repository settings.

Documentation will describe this ownership consistently. External SaaS semantic-review bots are removed from the active
template guidance and the unused `.macroscope` configuration is removed. Independent review uses Codex when Codex is not
the executor, or another agent/human when Codex is the executor.

### Dependency audit

The weekly audit will:

1. install exact dependencies when a lockfile exists;
2. run one JSON audit while preserving its exit status;
3. derive a short text summary from the JSON report;
4. upload both reports with `if: always()` and `if-no-files-found: error`;
5. leave the job failed when the configured audit threshold fails.

This preserves diagnostic artifacts without converting a security failure into a green check.

### Node runtime alignment

Nightly CI will use `node-version-file: .nvmrc`, matching pull-request CI and the declared runtime source of truth. The
obsolete Node 18/20 matrix will be removed. A future compatibility matrix requires an explicit supported-version policy;
it must not silently diverge from `.nvmrc`.

### Manifest and README

`MANIFEST.md` will match the final non-`.git` file tree and count. README will retain the application/template analysis,
describe the third Codex lane and independent-review invariant, and replace resolved known-error bullets with current
verification evidence and any genuinely remaining limitations.

## Verification design

Implementation will follow a fail-before/pass-after sequence:

1. Preserve the current failing `bash scripts/validate-template.sh` result as the approval-comment regression evidence.
2. Add deterministic repository-contract tests before changing active policy and workflows. The tests will cover:
   - explicit Codex executor support and reviewer separation;
   - absence of active global reviewer-only language;
   - disabled-only Linear bridge state and onboarding marker;
   - no legacy approval command or `R2/R3` terminology in active policy;
   - one routine dependency updater;
   - blocking dependency-audit status with report creation before upload;
   - nightly use of `.nvmrc`;
   - absence of active CodeRabbit, Macroscope, and CodeQL guidance;
   - exact manifest parity.
3. Run the new tests before implementation and confirm they fail for the intended current contradictions.
4. Apply the smallest coordinated policy, workflow, and documentation changes.
5. Run bridge unit tests, repository-contract tests, governance validation, secret scanning, shell syntax checks, JSON
   parsing, diff checks, and relevant structural workflow assertions.
6. Confirm the Linear bridge workflow is still disabled and no active counterpart exists.
7. Dispatch a separate read-only reviewer agent to inspect the approved specification, final diff, tests, security impact,
   and remaining contradictions. Codex will address findings and request re-review after material fixes.

No npm application suite or build is expected because this template currently has no `package.json`.

## Security and operational impact

This change expands who may implement explicitly assigned repository work but does not expand privileged capabilities.
All existing prohibitions on secrets, production data, merge, deployment, publication, workflow activation, repository
settings, IAM, billing, and destructive operations remain in force.

The dependency-audit repair strengthens failure visibility. The runtime alignment removes unsupported implicit
compatibility claims. Removing duplicate updater ownership reduces competing PRs and ambiguous remediation authority.
Keeping final review independent prevents Codex implementation capability from collapsing implementer and verifier into
one trust role.

No product API, schema, runtime dependency, production data, deployment target, secret, external service configuration,
or active Linear workflow is added or changed.

## Rollout and rollback

The changes are delivered as one governance repair because the policy, provenance fields, validators, and documentation
must agree atomically. Historical design artifacts remain for auditability. The disabled bridge remains inert throughout.

Rollback is a normal Git revert of the governance repair commit before merge. No data migration, external state change,
secret rotation, deployment rollback, or bridge cleanup is required.

## Acceptance criteria

1. Active documentation explicitly permits Codex implementation only when Nikolas assigns the task.
2. Every lane requires a final reviewer different from the implementer; Codex-authored work cannot list Codex as its
   independent reviewer.
3. Codex may apply external review findings, and material fixes require renewed independent review.
4. The Linear -> Jules starter remains present only as `.github/workflows/linear-jules-bridge.yml.disabled` with its
   onboarding marker and passing bridge tests.
5. No separate legacy approval comment or risk label is required.
6. Governance validation, repository-contract tests, bridge tests, secret checks, shell syntax, JSON parsing, manifest
   parity, and diff checks pass on the final working tree.
7. Dependency audit failures remain failures while JSON and text artifacts are uploaded after report creation.
8. Nightly CI reads the Node version from `.nvmrc`.
9. No routine dependency-update configuration is committed; stale external semantic-review bot guidance is absent.
10. A different agent or human completes the final independent review of Codex's implementation, with no unresolved
    blocking findings.

## Non-goals

- Activating, scheduling, piloting, or dispatching the Linear -> Jules bridge.
- Creating Linear or GitHub secrets, variables, issues, labels, or repository settings.
- Changing bridge routing from Jules to Codex.
- Adding application code, a package manifest, dependencies, deployment configuration, or infrastructure.
- Merging, deploying, publishing, enabling auto-merge, or changing branch protection.
- Rewriting historical approved design and implementation-plan artifacts.
