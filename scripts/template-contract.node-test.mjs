import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chmod, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import {
  validateActiveDocumentation,
  validateAutomationOwnership,
  validateBridgeState,
  validateRoleContract,
  validateWorkflowContract,
} from './template-contract.mjs';

async function createFixture(t, files) {
  const root = await mkdtemp(join(tmpdir(), 'template-contract-'));
  t.after(() => rm(root, { recursive: true, force: true }));

  for (const [relativePath, content] of Object.entries(files)) {
    const target = join(root, relativePath);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content, 'utf8');
  }

  return root;
}

const validRoleFiles = {
  'AGENTS.md': `### Explicit Codex work

Codex may implement only work explicitly assigned by Nikolas; read-only by default.
The implementer and final independent reviewer must be separate roles.
Require human pickup, human assignee, empty Delegate. No execution-trigger labels.
`,
  'CONTRIBUTING.md': `Codex may implement explicitly assigned work. The final reviewer must differ from every material implementer.`,
  '.github/PULL_REQUEST_TEMPLATE.md': `- Executor: \`cursor\` / \`manus\` / \`codex\` / \`human\`
- Material co-implementers: none / list all
- Reviewer: \`codex\` / independent human / other approved verifier
- Review-fix owner: originating executor
- The final reviewer must differ from every material implementer.
`,
  'docs/development/agent-workflow.md': `### Explicit Codex lane

Explicit task -> Codex implementation -> different agent or human review.
Codex is the executor only for work explicitly assigned by Nikolas.
Specification-heavy work still follows the Linear/Cursor, local/Cursor, or explicit Codex lane.
Use Codex as semantic reviewer when Codex did not materially implement; otherwise use another agent or human.
Run the assigned independent reviewer when the PR is ready and again after material fixes.
Executor → relevant deterministic checks → assigned independent final review → owner merge decision.
`,
  'docs/development/task-contract.md': `- Executor: \`cursor\`, \`manus\`, \`codex\`, or \`human\`
- The final reviewer must differ from every material implementer.
- Independent review scope and assigned reviewer:
`,
  'docs/development/linear-jules-bridge.md': `Retired dispatch integration; require explicit human pickup.`,
  'docs/maintainer/tech-stack.md': `Codex implements explicitly assigned work and uses a different final reviewer.
Selected executor → relevant checks → assigned independent final review → owner merge decision.
Sensitive work → selected executor → independent verification and relevant security gates → owner merge decision.`,
  'docs/template-customization-checklist.md': `- [ ] Keep implementer and final independent reviewer separate.`,
};

test('accepts explicitly assigned Codex implementation with a separate final reviewer', async (t) => {
  const root = await createFixture(t, validRoleFiles);

  assert.deepEqual(validateRoleContract(root), []);
});

test('rejects a role contract that omits the separate-reviewer invariant', async (t) => {
  const root = await createFixture(t, {
    ...validRoleFiles,
    'AGENTS.md': `### Explicit Codex work

Codex may implement only work explicitly assigned by Nikolas.
`,
  });

  assert.ok(
    validateRoleContract(root).some((error) => error.includes('separate final reviewer')),
  );
});

test('rejects global reviewer-only language for Codex in active role policy', async (t) => {
  const root = await createFixture(t, {
    ...validRoleFiles,
    'CONTRIBUTING.md': 'Codex is reviewer-only and never implements.',
  });

  assert.ok(validateRoleContract(root).some((error) => error.includes('reviewer-only')));
});

test('rejects a pull request template that requires risk classification', async (t) => {
  const root = await createFixture(t, {
    ...validRoleFiles,
    '.github/PULL_REQUEST_TEMPLATE.md': `${validRoleFiles['.github/PULL_REQUEST_TEMPLATE.md']}
## Risk class
`,
  });

  assert.ok(
    validateRoleContract(root).some((error) => error.includes('risk classification')),
  );
});

test('rejects a pull request template without complete implementation provenance', async (t) => {
  const root = await createFixture(t, {
    ...validRoleFiles,
    '.github/PULL_REQUEST_TEMPLATE.md': `- Executor: \`cursor\` / \`manus\` / \`codex\` / \`human\`
- Reviewer: \`codex\` / independent human / other approved verifier
- The final reviewer must differ from every material implementer.
`,
  });

  const errors = validateRoleContract(root);
  assert.ok(errors.some((error) => error.includes('material co-implementers')));
  assert.ok(errors.some((error) => error.includes('review-fix owner')));
});

test('rejects two-lane execution wording and unconditional Codex review routing', async (t) => {
  const root = await createFixture(t, {
    ...validRoleFiles,
    'docs/development/agent-workflow.md': `### Explicit Codex lane

Execution still follows the Linear/Jules or local/Antigravity lane.
Use Codex as the default semantic reviewer.
Run Codex review when the PR is ready.
`,
    'docs/development/task-contract.md': `- Executor: \`cursor\`, \`manus\`, \`codex\`, or \`human\`
- Codex review scope:
`,
    'docs/maintainer/tech-stack.md':
      'Selected executor -> relevant checks -> Codex verification -> owner merge decision.',
  });

  const errors = validateRoleContract(root);
  assert.ok(errors.some((error) => error.includes('all three execution lanes')));
  assert.ok(errors.some((error) => error.includes('conditional semantic reviewer')));
  assert.ok(errors.some((error) => error.includes('assigned independent reviewer')));
  assert.ok(errors.some((error) => error.includes('independent review scope')));
  assert.ok(errors.some((error) => error.includes('generic delivery pipelines')));
});

test('rejects optional independent review in routine delivery pipelines', async (t) => {
  const root = await createFixture(t, {
    ...validRoleFiles,
    'docs/development/agent-workflow.md': `${validRoleFiles['docs/development/agent-workflow.md']}
Executor → relevant deterministic checks → independent review when useful → owner merge decision.
`,
  });

  assert.ok(
    validateRoleContract(root).some((error) => error.includes('mandatory independent final review')),
  );
});

test('accepts a template without the retired dispatch integration', async (t) => {
  const root = await createFixture(t, {});
  assert.deepEqual(validateBridgeState(root), []);
});

test('rejects restoration of retired dispatch workflow or scripts', async (t) => {
  for (const path of [
    '.github/workflows/linear-jules-bridge.yml',
    '.github/workflows/linear-jules-bridge.yml.disabled',
    '.github/workflows/linear-jules-bridge.yaml',
    '.github/workflows/linear-jules-bridge.yaml.disabled',
    'scripts/linear-jules-bridge.mjs',
    'scripts/linear-jules-bridge.node-test.mjs',
  ]) {
    await t.test(path, async (subtest) => {
      const root = await createFixture(subtest, { [path]: 'retired integration' });
      assert.ok(validateBridgeState(root).some((error) => error.includes('must remain removed')));
    });
  }
});

test('rejects legacy trigger labels in active role policy', async (t) => {
  const root = await createFixture(t, {
    ...validRoleFiles,
    'AGENTS.md': `${validRoleFiles['AGENTS.md']}\nUse automation:ready to dispatch an agent.`,
  });
  assert.ok(validateRoleContract(root).some((error) => error.includes('legacy execution-trigger labels')));
});

test('rejects missing human pickup and Delegate gate', async (t) => {
  const root = await createFixture(t, {
    ...validRoleFiles,
    'AGENTS.md': validRoleFiles['AGENTS.md'].replace('Require human pickup, human assignee, empty Delegate. No execution-trigger labels.', ''),
  });
  assert.ok(validateRoleContract(root).some((error) => error.includes('verified human pickup')));
});

const validSecurityBaseline = `name: Security baseline
on:
  pull_request:
  push:
    branches: [main]
jobs:
  baseline:
    steps:
      - run: bash scripts/check-secrets.sh
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
      - run: npm audit --audit-level=high
`;

test('accepts a PR-only security baseline without retired nightly workflow', async (t) => {
  const root = await createFixture(t, {
    '.github/workflows/security-baseline.yml': validSecurityBaseline,
  });
  assert.deepEqual(validateWorkflowContract(root), []);
});

test('accepts a scheduled security baseline in a derived repository', async (t) => {
  const root = await createFixture(t, {
    '.github/workflows/security-baseline.yml': validSecurityBaseline.replace(
      '  pull_request:',
      "  schedule:\n    - cron: '17 4 * * 1'\n  pull_request:",
    ),
  });
  assert.deepEqual(validateWorkflowContract(root), []);
});

test('rejects CodeQL workflows and prohibited workflow patterns', async (t) => {
  const root = await createFixture(t, {
    '.github/workflows/security-baseline.yml': `${validSecurityBaseline}
      - uses: actions/checkout@main
`,
    '.github/workflows/codeql.yml': `on:
  pull_request_target:
permissions: write-all
jobs:
  scan:
    runs-on: self-hosted
`,
  });

  const errors = validateWorkflowContract(root);
  assert.ok(errors.some((error) => error.includes('CodeQL')));
  assert.ok(errors.some((error) => error.includes('pull_request_target')));
  assert.ok(errors.some((error) => error.includes('write-all')));
  assert.ok(errors.some((error) => error.includes('Self-hosted runners')));
  assert.ok(errors.some((error) => error.includes('@master or @main')));
});

test('rejects missing secret detection and a masked vulnerability audit', async (t) => {
  const root = await createFixture(t, {
    '.github/workflows/security-baseline.yml': validSecurityBaseline
      .replace('bash scripts/check-secrets.sh', 'echo no-secret-scan')
      .replace('npm audit --audit-level=high', 'npm audit --audit-level=high || true'),
  });
  const errors = validateWorkflowContract(root);
  assert.ok(errors.some((error) => error.includes('tracked secrets')));
  assert.ok(errors.some((error) => error.includes('non-masked')));
});

test('rejects restoring legacy duplicate dependency audit', async (t) => {
  const root = await createFixture(t, {
    '.github/workflows/security-baseline.yml': validSecurityBaseline,
    '.github/workflows/dependency-audit.yml': 'name: legacy audit\\n',
  });
  assert.ok(validateWorkflowContract(root).some((error) => error.includes('remain removed')));
});

test('rejects restoring nightly workflow in active or disabled form', async (t) => {
  for (const nightlyPath of [
    '.github/workflows/nightly-ci.yml',
    '.github/workflows/nightly-ci.yml.disabled',
  ]) {
    await t.test(nightlyPath, async (subtest) => {
      const root = await createFixture(subtest, {
        '.github/workflows/security-baseline.yml': validSecurityBaseline,
        [nightlyPath]: 'name: retired nightly CI',
      });
      assert.ok(validateWorkflowContract(root).some((error) => error.includes('must remain removed')));
    });
  }
});

const validAutomationFiles = {
  'docs/development/dependency-policy.md': 'Dependency updates require owner approval.',
  'docs/github-setup.md': 'Configure repository settings and an independent semantic reviewer.',
  'docs/integrations/security-quality-tools.md':
    'Use Codex when it did not implement; otherwise use another agent or human.',
  'docs/maintainer/tech-stack.md':
    'Codex may implement explicitly assigned work but never independently reviews its own changes.',
  '.github/workflows/sonarqube.yml.disabled': 'vars.ENABLE_SONARQUBE == true',
  '.github/workflows/snyk.yml.disabled': 'vars.ENABLE_SNYK == true',
};

test('accepts dependency governance without a committed routine updater', async (t) => {
  const root = await createFixture(t, validAutomationFiles);

  assert.deepEqual(validateAutomationOwnership(root), []);
});

test('rejects active external SaaS semantic review tooling', async (t) => {
  const root = await createFixture(t, {
    ...validAutomationFiles,
    '.macroscope/ignore': 'node_modules\n',
    'docs/github-setup.md': 'Enable CodeQL, CodeRabbit, or Macroscope.',
  });

  const errors = validateAutomationOwnership(root);
  assert.ok(errors.some((error) => error.includes('Macroscope configuration')));
  assert.ok(errors.some((error) => error.includes('SaaS semantic review bots')));
  assert.ok(errors.some((error) => error.includes('CodeQL')));
});

test('rejects stale Dependabot-specific scanner gates', async (t) => {
  const root = await createFixture(t, {
    ...validAutomationFiles,
    '.github/workflows/snyk.yml.disabled':
      "github.actor == 'dependabot[bot]' && vars.ENABLE_SNYK_DEPENDABOT == 'true'",
  });

  assert.ok(
    validateAutomationOwnership(root).some((error) =>
      error.includes('Dependabot-specific scanner gates'),
    ),
  );
});

const activeDocumentationPaths = [
  'AGENTS.md',
  'CONTRIBUTING.md',
  '.github/PULL_REQUEST_TEMPLATE.md',
  'docs/development/agent-workflow.md',
  'docs/development/task-contract.md',
  'docs/development/release-process.md',
  'docs/development/testing.md',
  'docs/development/dependency-policy.md',
  'docs/development/linear-jules-bridge.md',
  'docs/github-setup.md',
  'docs/maintainer/tech-stack.md',
  'docs/security/review-checklist.md',
  'docs/superpowers/README.md',
  'docs/template-customization-checklist.md',
  'README.md',
];
const validActiveDocumentationFiles = Object.fromEntries(
  activeDocumentationPaths.map((relativePath) => [
    relativePath,
    'Owner approval, impact assessment, rollback evidence, and independent review remain required when applicable.',
  ]),
);

test('accepts active policy without obsolete approval commands or undefined risk classes', async (t) => {
  const root = await createFixture(t, validActiveDocumentationFiles);

  assert.deepEqual(validateActiveDocumentation(root), []);
});

test('rejects obsolete approval commands and undefined risk classes in active policy', async (t) => {
  const root = await createFixture(t, {
    ...validActiveDocumentationFiles,
    'AGENTS.md': 'Require /approve <sha> before merge.',
    'docs/security/review-checklist.md': 'Use this checklist for R2/R3 work.',
  });

  const errors = validateActiveDocumentation(root);
  assert.ok(errors.some((error) => error.includes('obsolete approval mechanism')));
  assert.ok(errors.some((error) => error.includes('undefined risk classes')));
});

test('rejects the legacy shell-style approval placeholder in active policy', async (t) => {
  const root = await createFixture(t, {
    ...validActiveDocumentationFiles,
    'CONTRIBUTING.md': 'Require /approve $ before merge.',
  });

  assert.ok(
    validateActiveDocumentation(root).some((error) =>
      error.includes('obsolete approval mechanism'),
    ),
  );
});

test('rejects obsolete approval commands in testing policy', async (t) => {
  const root = await createFixture(t, {
    ...validActiveDocumentationFiles,
    'docs/development/testing.md': 'Require /approve <sha> before merge.',
  });

  assert.ok(
    validateActiveDocumentation(root).some((error) =>
      error.includes('obsolete approval mechanism'),
    ),
  );
});

test('rejects obsolete approval commands in dependency policy', async (t) => {
  const root = await createFixture(t, {
    ...validActiveDocumentationFiles,
    'docs/development/dependency-policy.md': 'Require /approve <sha> before merge.',
  });

  assert.ok(
    validateActiveDocumentation(root).some((error) =>
      error.includes('obsolete approval mechanism'),
    ),
  );
});

test('manifest declares a unique entry for every counted file', () => {
  const repoRoot = join(import.meta.dirname, '..');
  const manifest = readFileSync(join(repoRoot, 'MANIFEST.md'), 'utf8');
  const block = manifest.split('```text\n', 2)[1].split('\n```', 1)[0];
  const entries = block
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const declaredCount = Number(
    manifest.match(/Total files excluding this manifest: (\d+)/)?.[1],
  );
  const gitList = spawnSync('git', ['ls-files'], { cwd: repoRoot, encoding: 'utf8' });
  assert.equal(gitList.status, 0, gitList.stderr);
  const tracked = gitList.stdout
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && line !== 'MANIFEST.md')
    .sort();

  assert.equal(new Set(entries).size, entries.length);
  assert.equal(declaredCount, entries.length);
  assert.deepEqual([...entries].sort(), tracked);
});
