import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROLE_POLICY_FILES = [
  'AGENTS.md',
  'CONTRIBUTING.md',
  '.github/PULL_REQUEST_TEMPLATE.md',
  'docs/development/agent-workflow.md',
  'docs/development/task-contract.md',
  'docs/development/linear-jules-bridge.md',
  'docs/maintainer/tech-stack.md',
  'docs/template-customization-checklist.md',
];

const ACTIVE_DOCUMENTATION_FILES = [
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

function readRequired(rootDirectory, relativePath, errors) {
  const absolutePath = join(rootDirectory, relativePath);
  if (!existsSync(absolutePath)) {
    errors.push(`Required contract file is missing: ${relativePath}`);
    return '';
  }
  return readFileSync(absolutePath, 'utf8');
}



export function validateRoleContract(rootDirectory) {
  const errors = [];
  const documents = new Map(
    ROLE_POLICY_FILES.map((relativePath) => [
      relativePath,
      readRequired(rootDirectory, relativePath, errors),
    ]),
  );
  const agents = documents.get('AGENTS.md') ?? '';
  const pullRequest = documents.get('.github/PULL_REQUEST_TEMPLATE.md') ?? '';
  const agentWorkflow = documents.get('docs/development/agent-workflow.md') ?? '';
  const taskContract = documents.get('docs/development/task-contract.md') ?? '';
  const maintainerStack = documents.get('docs/maintainer/tech-stack.md') ?? '';
  const activeRolePolicy = [...documents.values()].join('\n');

  if (!/human pickup/i.test(agents) || !/human assignee/i.test(agents) || !/empty Delegate/i.test(agents) || !/No execution-trigger labels/i.test(agents) || !/read-only by default/i.test(agents)) {
    errors.push('AGENTS.md must enforce verified human pickup, human assignee, empty Delegate, no execution-trigger labels and read-only Codex default.');
  }
  if (/automation:ready|executor:jules|agent:jules|route:jules|LINEAR_JULES_(?:ENABLED|AUTO_DISPATCH)/i.test(activeRolePolicy)) {
    errors.push('Active role policy must not restore legacy execution-trigger labels or dispatch configuration.');
  }

  if (!/^### Explicit Codex work$/im.test(agents)) {
    errors.push('AGENTS.md must define an Explicit Codex work lane.');
  }
  if (!/Codex may implement only work explicitly assigned by Nikolas/i.test(agents)) {
    errors.push('Codex implementation must require explicit assignment by Nikolas.');
  }
  if (!/implementer and (?:the )?final independent reviewer must be separate/i.test(agents)) {
    errors.push('AGENTS.md must require a separate final reviewer from every implementer.');
  }
  if (/reviewer-only/i.test(activeRolePolicy)) {
    errors.push('Active role policy must not classify Codex globally as reviewer-only.');
  }
  if (!/`cursor` \/ `manus` \/ `codex` \/ `human`/.test(pullRequest)) {
    errors.push('The pull request template must allow codex as an executor.');
  }
  if (!/final reviewer must differ from every material implementer/i.test(pullRequest)) {
    errors.push('The pull request template must enforce reviewer separation.');
  }
  if (!/^- Material co-implementers:/im.test(pullRequest)) {
    errors.push('The pull request template must record all material co-implementers.');
  }
  if (!/^- Review-fix owner:/im.test(pullRequest)) {
    errors.push('The pull request template must record the review-fix owner.');
  }
  if (/^## Risk class/m.test(pullRequest)) {
    errors.push('Pull request template must not require risk classification.');
  }
  if (!/^### Explicit Codex lane$/im.test(agentWorkflow)) {
    errors.push('The agent workflow must document the Explicit Codex lane.');
  }
  if (!/Codex is the executor only for work explicitly assigned by Nikolas/i.test(agentWorkflow)) {
    errors.push('The agent workflow Executor role must include explicitly assigned Codex work.');
  }
  if (!/Linear\/Cursor, local\/Cursor, or explicit Codex lane/i.test(agentWorkflow)) {
    errors.push('Specification-heavy work must preserve all three execution lanes.');
  }
  if (
    !/Use Codex as (?:the )?semantic reviewer when Codex did not materially implement; otherwise\s+use another (?:suitable )?agent or human/i.test(
      agentWorkflow,
    )
  ) {
    errors.push('The agent workflow must make Codex a conditional semantic reviewer.');
  }
  if (!/Run the assigned independent reviewer when the PR is ready and again after material fixes/i.test(agentWorkflow)) {
    errors.push('Review timing guidance must refer to the assigned independent reviewer.');
  }
  if (
    /independent review when useful/i.test(`${agentWorkflow}\n${maintainerStack}`) ||
    !/executor\s*→\s*relevant deterministic checks\s*→\s*assigned independent final review/i.test(
      agentWorkflow,
    )
  ) {
    errors.push('Routine delivery pipelines must require mandatory independent final review.');
  }
  if (!/`codex`/.test(taskContract)) {
    errors.push('The Task Contract must allow codex as an executor.');
  }
  if (!/Independent review scope and assigned reviewer/i.test(taskContract)) {
    errors.push('The Task Contract must record independent review scope and reviewer assignment.');
  }
  if (
    !/selected executor\s*→\s*relevant checks\s*→\s*assigned independent final review/i.test(
      maintainerStack,
    ) ||
    !/selected executor\s*→\s*independent verification and relevant security gates/i.test(
      maintainerStack,
    )
  ) {
    errors.push('Maintainer generic delivery pipelines must route to independent review.');
  }

  return errors;
}

export function validateBridgeState(rootDirectory) {
  const retiredPaths = [
    '.github/workflows/linear-jules-bridge.yml',
    '.github/workflows/linear-jules-bridge.yml.disabled',
    '.github/workflows/linear-jules-bridge.yaml',
    '.github/workflows/linear-jules-bridge.yaml.disabled',
    'scripts/linear-jules-bridge.mjs',
    'scripts/linear-jules-bridge.node-test.mjs',
  ];
  return retiredPaths.filter((relativePath) => existsSync(join(rootDirectory, relativePath)))
    .map((relativePath) => `Retired Linear dispatch integration must remain removed: ${relativePath}`);
}

export function validateWorkflowContract(rootDirectory) {
  const errors = [];
  const baseline = readRequired(rootDirectory, '.github/workflows/security-baseline.yml', errors);

  if (existsSync(join(rootDirectory, '.github/workflows/dependency-audit.yml'))) {
    errors.push('Legacy dependency-audit workflow must remain removed.');
  }
  if (!/^\s*pull_request\s*:/m.test(baseline) || !/^\s*push\s*:/m.test(baseline)) {
    errors.push('Security baseline must run on pull requests and main pushes.');
  }
  if (!/scripts\/check-secrets\.sh/.test(baseline)) {
    errors.push('Security baseline must check tracked secrets.');
  }
  if (!/npm audit --audit-level=high/.test(baseline) ||
      /npm audit[^\n]*\|\|\s*true/.test(baseline)) {
    errors.push('Security baseline must run a non-masked high-severity audit.');
  }
  if (existsSync(join(rootDirectory, '.github/workflows/nightly-ci.yml.disabled')) ||
      existsSync(join(rootDirectory, '.github/workflows/nightly-ci.yml'))) {
    errors.push('Retired nightly CI workflow must remain removed.');
  }

  const workflowDir = join(rootDirectory, '.github/workflows');
  if (existsSync(workflowDir)) {
    const workflowEntries = readdirSync(workflowDir, { withFileTypes: true }).filter((entry) =>
      entry.isFile(),
    );
    if (workflowEntries.some((entry) => /codeql/i.test(entry.name))) {
      errors.push('CodeQL workflows are intentionally excluded from this template.');
    }

    const workflowFiles = workflowEntries
      .filter((entry) => /\.ya?ml(?:\.disabled)?$/i.test(entry.name))
      .map((entry) => join('.github/workflows', entry.name))
      .sort((left, right) => left.localeCompare(right, 'en'));

    for (const relativePath of workflowFiles) {
      const content = readFileSync(join(rootDirectory, relativePath), 'utf8');
      if (/pull_request_target:/.test(content)) {
        errors.push(
          `pull_request_target is prohibited by the template security policy: ${relativePath}`,
        );
      }
      if (/permissions:\s*write-all/.test(content)) {
        errors.push(`write-all workflow permission is prohibited: ${relativePath}`);
      }
      if (/runs-on:\s*self-hosted/.test(content)) {
        errors.push(
          `Self-hosted runners require an explicit repository-specific security review: ${relativePath}`,
        );
      }
      if (/uses:\s+\S+@(?:master|main)(?:\s|$)/m.test(content)) {
        errors.push(`Floating action references to @master or @main are prohibited: ${relativePath}`);
      }
    }
  }

  return errors;
}

export function validateAutomationOwnership(rootDirectory) {
  const errors = [];
  const activeGuidancePaths = [
    'docs/development/dependency-policy.md',
    'docs/github-setup.md',
    'docs/integrations/security-quality-tools.md',
    'docs/maintainer/tech-stack.md',
  ];
  const activeGuidanceDocuments = new Map(
    activeGuidancePaths.map((relativePath) => [
      relativePath,
      readRequired(rootDirectory, relativePath, errors),
    ]),
  );
  const activeGuidance = [...activeGuidanceDocuments.values()].join('\n');
  const githubSetup = activeGuidanceDocuments.get('docs/github-setup.md') ?? '';
  const scannerContracts = [
    readRequired(rootDirectory, '.github/workflows/sonarqube.yml.disabled', errors),
    readRequired(rootDirectory, '.github/workflows/snyk.yml.disabled', errors),
  ].join('\n');

  if (existsSync(join(rootDirectory, '.macroscope/ignore'))) {
    errors.push('Stale Macroscope configuration must not remain in the active template.');
  }
  if (/CodeRabbit|Macroscope/i.test(activeGuidance)) {
    errors.push('Active guidance must not recommend external SaaS semantic review bots.');
  }
  if (/CodeQL/i.test(githubSetup)) {
    errors.push('GitHub setup must not recommend CodeQL when the template has no CodeQL workflow.');
  }
  if (/Dependabot/i.test(scannerContracts)) {
    errors.push('Active automation must not retain Dependabot-specific scanner gates.');
  }

  return errors;
}

export function validateActiveDocumentation(rootDirectory) {
  const errors = [];
  const activeDocumentation = ACTIVE_DOCUMENTATION_FILES
    .map((relativePath) => readRequired(rootDirectory, relativePath, errors))
    .join('\n');

  if (/\/approve\s+(?:<sha>|\$)/i.test(activeDocumentation)) {
    errors.push('Active policy must not mention or require the obsolete approval mechanism.');
  }
  if (/\bR[0-3](?:\/R[0-3])?\b/.test(activeDocumentation)) {
    errors.push('Active policy must not use undefined risk classes; describe concrete impact instead.');
  }

  return errors;
}

export function validateTemplateContract(rootDirectory = process.cwd()) {
  return [
    ...validateRoleContract(rootDirectory),
    ...validateBridgeState(rootDirectory),
    ...validateWorkflowContract(rootDirectory),
    ...validateAutomationOwnership(rootDirectory),
    ...validateActiveDocumentation(rootDirectory),
  ];
}

export function main(rootDirectory = process.cwd()) {
  const errors = validateTemplateContract(rootDirectory);
  if (errors.length === 0) {
    console.log('Template contract validation passed.');
    return 0;
  }

  for (const error of errors) console.error(`- ${error}`);
  return 1;
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isCli) process.exitCode = main();
