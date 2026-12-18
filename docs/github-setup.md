# GitHub Repository Setup

Repository files cannot enforce branch protection, Actions policy, secrets, or paid integrations. Configure these
settings after creating a repository from the template.

## Template repository

1. Create a repository and push this directory.
2. In **Settings → General**, enable **Template repository**.
3. Decide visibility and add a license before public distribution.
4. Replace generic project/security descriptions before feature development.

## Default branch ruleset

Create a ruleset targeting `main`:

- require a pull request before merging;
- require conversation resolution;
- require status checks: `validate`, `node-quality`, and `baseline`;
- require the branch to be up to date when the repository has meaningful merge contention;
- block force pushes and branch deletion;
- restrict bypass to the repository owner for emergencies only;
- disable auto-merge unless there is a specific controlled use case.

### Approval caveat for a solo maintainer

GitHub does not allow a PR author to approve their own PR. Requiring one approval works when an agent/bot account opens
the PR and Nikolas reviews it. When local agents push under Nikolas's own account, enforce human review operationally
and rely on required checks, because a self-approval requirement cannot be satisfied by the same identity.

## Actions security

In **Settings → Actions → General**:

- default `GITHUB_TOKEN` to read-only;
- allow write permissions only in a narrowly scoped trusted workflow;
- do not allow untrusted forks to receive write tokens or secrets;
- do not use self-hosted runners for public/untrusted PRs;
- require approval for first-time outside contributors when relevant;
- restrict allowed actions according to repository risk.

GitHub-native vulnerability alerts and optional security updates may be enabled as repository settings. All dependency
updates remain subject to CI and human merge review.

## Secrets and environments

- Store environment-specific values in GitHub Environments or the deployment platform, not repository files.
- Use separate non-production and production credentials.
- Protect production environments with required reviewers.
- Scope credentials to the minimum repository, environment, operation, and lifetime.
- Rotate any credential that appears in Git history; deletion from the latest commit is insufficient.

## Optional integrations

Enable only after reading `docs/integrations/security-quality-tools.md`:

- SonarQube Cloud;
- Snyk for dependency, IaC, or container scanning when its scope does not duplicate another blocking tool;
- a final semantic reviewer independent from every material implementer;
- dedicated secret scanning.

Record which checks are blocking and which are advisory. Avoid two blocking tools owning the same defect category.
