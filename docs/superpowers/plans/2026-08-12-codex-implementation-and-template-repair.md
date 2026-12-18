> **COMPLETED.** This implementation plan has been executed. Current specification:
> `docs/superpowers/specs/2026-08-12-codex-implementation-and-template-repair-design.md`.

# Codex Implementation Separation and Template Repair Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permit explicitly assigned Codex implementation with independent final review while repairing every reproduced
governance, CI, dependency-automation, manifest, and active-documentation inconsistency in the bare template.

**Architecture:** Keep the existing Linear/Jules and local/Antigravity lanes, add an explicit Codex lane, and enforce that
no material implementer can be the final independent reviewer. Encode cross-file invariants in a dependency-free Node test,
keep the Linear bridge disabled, and repair workflows at their source rather than masking failures in documentation.

**Tech Stack:** Markdown policy files, Node.js ESM and `node:test`, Bash validation, and GitHub Actions YAML.

## TDD execution amendment

The initial plan examples below use direct source-text assertions. `superpowers:test-driven-development` and its
`writing-good-tests` reference require tests to exercise an observable boundary instead of acting as change detectors.
This amendment supersedes those direct-read test snippets while preserving every task, file, and acceptance criterion.

Create both:

- `scripts/template-contract.mjs` — executable repository validator;
- `scripts/template-contract.node-test.mjs` — fixture-driven tests of validator results.

The production module exports these exact interfaces, each returning an array of actionable error strings:

```javascript
validateRoleContract(rootDirectory)
validateBridgeState(rootDirectory)
validateWorkflowContract(rootDirectory)
validateAutomationOwnership(rootDirectory)
validateActiveDocumentation(rootDirectory)
validateTemplateContract(rootDirectory)
```

Tests create isolated temporary repository fixtures, call the relevant function, and assert accepted or rejected behavior.
Each test must name the policy violation it catches: same implementer/reviewer, missing explicit Codex assignment,
active/missing bridge, masked or misordered audit, literal nightly Node versions, duplicate updater ownership, active SaaS
review guidance, obsolete approval/risk terminology, or manifest mismatch. `scripts/validate-template.sh` invokes
`node scripts/template-contract.mjs` against the real checkout. The direct-read snippets later in this plan are design
examples only and must not be copied into the final test file.

## Global Constraints

- Codex implementation requires explicit assignment by Nikolas.
- The final independent reviewer must be a different agent or human from every material implementer.
- Codex may apply independent review findings, but material fixes require renewed independent review.
- Nikolas remains the only merge, deployment, publication, secrets, permissions, settings, billing, and production
  decision-maker.
- Keep `.github/workflows/linear-jules-bridge.yml.disabled` present with
  `TEMPLATE_DISABLED_UNTIL_REPOSITORY_ONBOARDING`; do not create the active workflow.
- Do not activate, schedule, pilot, or dispatch the Linear bridge and do not access Linear or GitHub external services.
- Do not add application packages, dependencies, infrastructure, deployment configuration, secrets, or repository settings.
- Preserve historical specifications and plans; active documentation is superseded by the approved 2026-08-12 design.
- Keep the pre-existing uncommitted README analysis and reconcile it only in the final documentation task.

---

### Task 1: Add the explicit Codex lane and review-separation contract

**Files:**

- Create: `scripts/template-contract.node-test.mjs`
- Create: `scripts/template-contract.mjs`
- Modify: `AGENTS.md`
- Modify: `CONTRIBUTING.md`
- Modify: `.github/PULL_REQUEST_TEMPLATE.md`
- Modify: `docs/development/agent-workflow.md`
- Modify: `docs/development/task-contract.md`
- Modify: `docs/development/linear-jules-bridge.md`
- Modify: `docs/maintainer/tech-stack.md`
- Modify: `docs/template-customization-checklist.md`
- Modify: `scripts/linear-jules-bridge.mjs`
- Modify: `scripts/linear-jules-bridge.node-test.mjs`
- Modify: `MANIFEST.md`

**Interfaces:**

- Consumes: the approved three-lane contract in
  `docs/superpowers/specs/2026-08-12-codex-implementation-and-template-repair-design.md`.
- Produces: PR provenance accepting `executor: codex`, a reviewer-separation invariant,
  `scripts/template-contract.mjs` as the executable validation boundary, and
  `scripts/template-contract.node-test.mjs` as its fixture-driven regression suite.

- [ ] **Step 1: Write failing role-contract tests**

Create `scripts/template-contract.node-test.mjs` with the role and bridge-state tests below:

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');

test('active policy permits explicitly assigned Codex implementation with independent review', () => {
  const agents = read('AGENTS.md');
  const workflow = read('docs/development/agent-workflow.md');
  const taskContract = read('docs/development/task-contract.md');
  const pullRequest = read('.github/PULL_REQUEST_TEMPLATE.md');

  assert.match(agents, /explicitly assigned to Codex/i);
  assert.match(agents, /implementer.*independent reviewer.*separate/i);
  assert.match(workflow, /Explicit Codex/i);
  assert.match(taskContract, /`codex`/);
  assert.match(pullRequest, /`jules` \/ `antigravity` \/ `codex` \/ `human`/);
  assert.match(pullRequest, /reviewer.*must differ/i);
});

test('active policy does not globally classify Codex as reviewer-only', () => {
  const active = [
    'AGENTS.md',
    'CONTRIBUTING.md',
    '.github/PULL_REQUEST_TEMPLATE.md',
    'docs/development/agent-workflow.md',
    'docs/development/task-contract.md',
    'docs/development/linear-jules-bridge.md',
    'docs/maintainer/tech-stack.md',
    'docs/template-customization-checklist.md',
  ].map(read).join('\n');
  assert.doesNotMatch(active, /reviewer-only/i);
});

test('Linear bridge remains present only as a disabled starter', () => {
  assert.equal(existsSync('.github/workflows/linear-jules-bridge.yml'), false);
  assert.equal(existsSync('.github/workflows/linear-jules-bridge.yml.disabled'), true);
  assert.match(
    read('.github/workflows/linear-jules-bridge.yml.disabled'),
    /TEMPLATE_DISABLED_UNTIL_REPOSITORY_ONBOARDING/,
  );
});
```

- [ ] **Step 2: Run the role-contract tests and verify RED**

Run:

```bash
node --test scripts/template-contract.node-test.mjs
```

Expected: the Codex assignment, separate reviewer, executor enum, and reviewer-only assertions fail; the disabled bridge
assertion passes.

- [ ] **Step 3: Implement the three-lane contract**

Apply the approved wording consistently:

- add an `Explicit Codex work` lane to `AGENTS.md` and `docs/development/agent-workflow.md`;
- replace the global reviewer-only prohibition with the invariant that implementers and final independent reviewers differ;
- allow Codex to implement only tasks explicitly assigned by Nikolas and never actionable Linear work owned by Jules;
- state that Codex may fix another reviewer's findings and that material fixes require re-review;
- add `codex` to executor choices and require disclosure of material co-implementers;
- preserve all privileged/destructive-action prohibitions;
- change bridge-generated prose from a global reviewer-only claim to the contextual statement that Codex reviews the
  Jules implementation in that lane;
- adjust the bridge test to assert the contextual wording;
- add both template-contract scripts to `MANIFEST.md` and increment its count by two.

- [ ] **Step 4: Run role, bridge, manifest, and diff checks**

Run:

```bash
node --test scripts/template-contract.node-test.mjs scripts/linear-jules-bridge.node-test.mjs
node scripts/template-contract.mjs
python3 - <<'PY'
from pathlib import Path
text = Path('MANIFEST.md').read_text()
declared = {
    line.strip()
    for line in text.split('```text\n', 1)[1].split('\n```', 1)[0].splitlines()
    if line.strip()
}
actual = {
    path.as_posix()
    for path in Path('.').rglob('*')
    if path.is_file() and '.git' not in path.parts and path.as_posix() != 'MANIFEST.md'
}
assert declared == actual
PY
git diff --check
```

Expected: all tests and structural checks pass.

- [ ] **Step 5: Commit the role contract**

```bash
git add AGENTS.md CONTRIBUTING.md .github/PULL_REQUEST_TEMPLATE.md \
  docs/development/agent-workflow.md docs/development/task-contract.md \
  docs/development/linear-jules-bridge.md docs/maintainer/tech-stack.md \
  docs/template-customization-checklist.md scripts/linear-jules-bridge.mjs \
  scripts/linear-jules-bridge.node-test.mjs scripts/template-contract.mjs \
  scripts/template-contract.node-test.mjs MANIFEST.md
git commit -m "feat(governance): allow explicitly assigned Codex implementation"
```

### Task 2: Repair dependency audit and Node runtime alignment

**Files:**

- Modify: `scripts/template-contract.node-test.mjs`
- Modify: `.github/workflows/dependency-audit.yml`
- Modify: `.github/workflows/nightly-ci.yml`
- Modify: `scripts/validate-template.sh`

**Interfaces:**

- Consumes: the repository-contract test harness from Task 1 and `.nvmrc` as the Node runtime source of truth.
- Produces: a blocking audit with always-uploaded artifacts and a nightly workflow using `node-version-file: .nvmrc`.

- [ ] **Step 1: Add failing workflow-contract tests**

Append these tests to `scripts/template-contract.node-test.mjs`:

```javascript
test('dependency audit preserves failure while uploading reports after creation', () => {
  const workflow = read('.github/workflows/dependency-audit.yml');
  const saveIndex = workflow.indexOf('name: Save audit reports');
  const uploadIndex = workflow.indexOf('name: Upload audit reports');

  assert.ok(saveIndex >= 0 && uploadIndex > saveIndex);
  assert.doesNotMatch(workflow, /npm audit[^\n]*\|\| true/);
  assert.match(workflow, /if: always\(\) && steps\.npm\.outputs\.enabled == 'true'/);
  assert.match(workflow, /if-no-files-found: error/);
  assert.match(workflow, /npm-audit\.json/);
  assert.match(workflow, /npm-audit-report\.txt/);
});

test('nightly CI uses the declared Node runtime source of truth', () => {
  const workflow = read('.github/workflows/nightly-ci.yml');
  assert.match(workflow, /node-version-file: \.nvmrc/);
  assert.doesNotMatch(workflow, /node-version: \$\{\{ matrix\.node-version \}\}/);
  assert.doesNotMatch(workflow, /node-version: \[18, 20\]/);
});
```

- [ ] **Step 2: Run workflow-contract tests and verify RED**

Run:

```bash
node --test scripts/template-contract.node-test.mjs
```

Expected: the dependency-audit and nightly-runtime tests fail against the current workflow files.

- [ ] **Step 3: Fix dependency audit at the source**

Replace the masked audit and out-of-order upload with:

```yaml
      - name: Save audit reports
        if: steps.npm.outputs.enabled == 'true'
        shell: bash
        run: |
          set -euo pipefail
          audit_status=0
          npm audit --audit-level=high --json > npm-audit.json || audit_status=$?
          jq -r '.metadata.vulnerabilities | to_entries | map("\(.key): \(.value)") | .[]' \
            npm-audit.json > npm-audit-report.txt
          exit "$audit_status"

      - name: Upload audit reports
        if: always() && steps.npm.outputs.enabled == 'true'
        uses: actions/upload-artifact@v7
        with:
          name: npm-audit-report
          path: |
            npm-audit.json
            npm-audit-report.txt
          if-no-files-found: error
```

- [ ] **Step 4: Align nightly CI and strengthen governance regression checks**

Remove the Node 18/20 matrix and configure `actions/setup-node@v7` with:

```yaml
        with:
          node-version-file: .nvmrc
          cache: npm
```

Add focused structural checks to `scripts/validate-template.sh` that reject masked dependency audits, report upload before
creation, and literal nightly `node-version` values.

- [ ] **Step 5: Run workflow and shell checks**

Run:

```bash
node --test scripts/template-contract.node-test.mjs
bash -n scripts/validate-template.sh
git diff --check
```

Expected: all checks pass.

- [ ] **Step 6: Commit workflow repairs**

```bash
git add scripts/template-contract.node-test.mjs .github/workflows/dependency-audit.yml \
  .github/workflows/nightly-ci.yml scripts/validate-template.sh
git commit -m "fix(ci): restore reliable audit and runtime gates"
```

### Task 3: Restore single-tool dependency ownership and remove stale SaaS review tooling

**Files:**

- Modify: `scripts/template-contract.node-test.mjs`
- Delete: `.github/dependabot.yml`
- Delete: `.macroscope/ignore`
- Modify: `docs/development/dependency-policy.md`
- Modify: `docs/github-setup.md`
- Modify: `docs/integrations/security-quality-tools.md`
- Modify: `docs/maintainer/tech-stack.md`
- Modify: `MANIFEST.md`

**Interfaces:**

- Consumes: active governance documents and scanner templates.
- Produces: dependency governance and independent semantic review without external SaaS review bots.

- [ ] **Step 1: Add failing automation-ownership tests**

Append:

```javascript
test('active guidance excludes external SaaS semantic review bots', () => {
  const files = [
    'docs/github-setup.md',
    'docs/integrations/security-quality-tools.md',
    'docs/maintainer/tech-stack.md',
  ];
  const text = files.map(read).join('\n');
  assert.doesNotMatch(text, /CodeRabbit|Macroscope/);
  assert.doesNotMatch(read('docs/github-setup.md'), /CodeQL/);
  assert.equal(existsSync('.macroscope/ignore'), false);
});
```

- [ ] **Step 2: Run ownership tests and verify RED**

Run:

```bash
node --test scripts/template-contract.node-test.mjs
```

Expected: Dependabot and Macroscope presence plus active SaaS guidance cause failures.

- [ ] **Step 3: Remove duplication and align active guidance**

- delete `.github/dependabot.yml` and `.macroscope/ignore`;
- describe GitHub-native vulnerability alerts/security updates as repository settings, not another committed schedule;
- remove CodeRabbit and Macroscope as active semantic-review options;
- state that Codex reviews when it did not implement, otherwise another suitable agent or human reviews;
- remove the stale optional CodeQL entry from `docs/github-setup.md` while retaining the canonical AppSec policy that
  CodeQL is excluded unless a separate future decision replaces the current ownership model;
- remove deleted files from `MANIFEST.md` and decrement its count by two.

- [ ] **Step 4: Run ownership, JSON, manifest, and diff checks**

Run:

```bash
node --test scripts/template-contract.node-test.mjs
python3 - <<'PY'
from pathlib import Path
text = Path('MANIFEST.md').read_text()
declared = {
    line.strip()
    for line in text.split('```text\n', 1)[1].split('\n```', 1)[0].splitlines()
    if line.strip()
}
actual = {
    path.as_posix()
    for path in Path('.').rglob('*')
    if path.is_file() and '.git' not in path.parts and path.as_posix() != 'MANIFEST.md'
}
assert declared == actual
PY
git diff --check
```

Expected: all checks pass.

- [ ] **Step 5: Commit ownership cleanup**

```bash
git add scripts/template-contract.node-test.mjs docs/development/dependency-policy.md \
  docs/github-setup.md docs/integrations/security-quality-tools.md docs/maintainer/tech-stack.md \
  MANIFEST.md .github/dependabot.yml .macroscope/ignore
git commit -m "chore(governance): remove duplicate automation and review tooling"
```

### Task 4: Consolidate active documentation, validator semantics, and README evidence

**Files:**

- Modify: `scripts/template-contract.node-test.mjs`
- Modify: `scripts/validate-template.sh`
- Modify: `docs/superpowers/README.md`
- Modify: `docs/security/review-checklist.md`
- Modify: `docs/development/release-process.md`
- Modify: `README.md`
- Modify: `MANIFEST.md`

**Interfaces:**

- Consumes: the repaired policy and workflows from Tasks 1–3 plus the pre-existing README analysis.
- Produces: one current active-documentation contract and a governance validator that passes without weakening the ban on
  the obsolete approval mechanism.

- [ ] **Step 1: Add failing active-documentation tests**

Append:

```javascript
test('active policy has no obsolete approval command or undefined risk classes', () => {
  const files = [
    'AGENTS.md',
    'CONTRIBUTING.md',
    '.github/PULL_REQUEST_TEMPLATE.md',
    'docs/development/agent-workflow.md',
    'docs/development/task-contract.md',
    'docs/development/release-process.md',
    'docs/development/linear-jules-bridge.md',
    'docs/github-setup.md',
    'docs/maintainer/tech-stack.md',
    'docs/security/review-checklist.md',
    'docs/superpowers/README.md',
    'docs/template-customization-checklist.md',
    'README.md',
  ];
  const text = files.map(read).join('\n');
  assert.doesNotMatch(text, /\/approve\s+<sha>/);
  assert.doesNotMatch(text, /\bR[0-3](?:\/R[0-3])?\b/);
});

test('manifest exactly describes the non-git file tree', () => {
  const manifest = read('MANIFEST.md');
  const block = manifest.split('```text\n', 2)[1].split('\n```', 1)[0];
  const declared = new Set(block.split('\n').map((line) => line.trim()).filter(Boolean));
  const declaredCount = Number(
    manifest.match(/Total files excluding this manifest: (\d+)/)?.[1],
  );
  assert.equal(declaredCount, declared.size);
});
```

The existing Python parity check in `scripts/validate-template.sh` remains the authoritative full tree comparison.

- [ ] **Step 2: Run active-documentation tests and verify RED**

Run:

```bash
node --test scripts/template-contract.node-test.mjs
```

Expected: obsolete approval-command and `R2/R3` references fail.

- [ ] **Step 3: Remove obsolete active terminology without weakening controls**

- replace explicit legacy approval-command references with “no separate approval comment is required”;
- replace `R2/R3` with “sensitive, destructive, or trust-boundary-changing work”;
- keep risk labels absent while retaining impact assessment, owner approval, rollback, and independent review;
- update the validator error to state that active policy must not mention or require the obsolete approval mechanism;
- keep historical specs/plans outside the active-policy scan unchanged.

- [ ] **Step 4: Reconcile README with the repaired repository**

Keep the application/template analysis but:

- add the explicit Codex lane and conditional reviewer selection;
- state that Codex may fix independent-review findings followed by re-review;
- remove resolved failure bullets for governance, audit ordering, Node drift, manifest drift, obsolete terminology, and SaaS
  review guidance;
- retain genuine limitations: no application package/runtime/deployment/license, external settings not configured, and
  Linear bridge disabled;
- record only verification commands actually run on the final revision.

- [ ] **Step 5: Synchronize manifest and run the full local gate**

Run:

```bash
node --test scripts/template-contract.node-test.mjs scripts/linear-jules-bridge.node-test.mjs
bash scripts/validate-template.sh
bash scripts/check-secrets.sh
for file in scripts/*.sh; do bash -n "$file"; done
git diff --check
test ! -e .github/workflows/linear-jules-bridge.yml
test -s .github/workflows/linear-jules-bridge.yml.disabled
grep -q TEMPLATE_DISABLED_UNTIL_REPOSITORY_ONBOARDING \
  .github/workflows/linear-jules-bridge.yml.disabled
```

Expected: every command exits zero.

- [ ] **Step 6: Commit documentation and validation consolidation**

```bash
git add scripts/template-contract.node-test.mjs scripts/validate-template.sh \
  docs/superpowers/README.md docs/security/review-checklist.md \
  docs/development/release-process.md README.md MANIFEST.md
git commit -m "docs(governance): align template contract and evidence"
```

### Task 5: Perform final verification and independent review

**Files:**

- Review: all changes from the approved design commit through the final implementation commit.
- Modify only when required by a validated independent-review finding.

**Interfaces:**

- Consumes: the approved specification, implementation plan, final diff, and fresh deterministic evidence.
- Produces: independent review evidence from an agent that did not implement the change and a clean final verification
  result after any review fixes.

- [ ] **Step 1: Run final deterministic verification on current HEAD**

Run:

```bash
node --test scripts/template-contract.node-test.mjs scripts/linear-jules-bridge.node-test.mjs
bash scripts/validate-template.sh
bash scripts/check-secrets.sh
for file in scripts/*.sh; do bash -n "$file"; done
git diff --check main...HEAD
git status --short --branch
```

Expected: deterministic checks pass and only intended state remains.

- [ ] **Step 2: Dispatch a read-only independent reviewer agent**

Provide the reviewer:

- the approved design path;
- this implementation plan path;
- `git diff main...HEAD`;
- test and validation output;
- explicit instruction to find correctness, security, workflow, contract, test, and scope issues without editing files.

Expected: a findings-first review from an agent that made no implementation changes.

- [ ] **Step 3: Address validated findings and repeat review when material**

For every finding, reproduce or prove it from the repository before editing. Apply the smallest fix, rerun affected and full
checks, commit with a scoped Conventional Commit message, and send the updated diff back to the independent reviewer.

Expected: no unresolved blocking findings remain; the final reviewer is not Codex.

- [ ] **Step 4: Produce the completion report**

Report changed files and behavior, commands and exact results, unexecuted checks and reasons, test coverage, security and
configuration impact, source/executor/reviewer/review-fix ownership, bridge-disabled proof, residual concerns, branch, and
commits. Do not merge, push, deploy, enable workflows, or change repository settings.
