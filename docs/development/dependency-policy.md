# Dependency Policy

## Default decision order

1. Use the language/runtime/platform capability.
2. Reuse an existing repository dependency.
3. Use a small maintained open-source dependency.
4. Buy or adopt a managed service when it clearly improves value, reliability, or time-to-market.
5. Build custom infrastructure only when the previous options are insufficient and the need is validated.

## Approval requirement

Adding a package or performing a major upgrade requires explicit owner approval. The PR must document:

- the requirement it satisfies;
- alternatives considered, including no new dependency;
- maintenance activity and ownership;
- license compatibility;
- known security advisories and supply-chain risk;
- transitive dependency and install-script impact;
- runtime, bundle, startup, memory, and operational cost where relevant;
- vendor lock-in and removal/migration strategy.

## Versioning and lockfiles

- Commit `package-lock.json` with `package.json` changes.
- Use `npm ci` in CI.
- Pin the Node version in `.nvmrc` and keep it on a supported LTS line.
- Use the `packageManager` field in `package.json` when a package is added.
- Do not edit lockfiles manually.
- Keep feature changes separate from broad dependency refreshes.

## Automated updates

The template does not prescribe a routine dependency-update mechanism. Any mechanism adopted by a derived repository
must keep major versions behind explicit approval and must never bypass tests or the owner's merge decision. GitHub-native
vulnerability alerts and optional security updates are repository settings. Security fixes may be expedited, but must not
bypass compatibility verification.

## Vulnerability handling

- Confirm reachability and real impact; scanner severity alone is not sufficient.
- Fix reachable high/critical vulnerabilities before release unless an explicit, time-bounded risk acceptance exists.
- Prefer upgrading or removing the dependency over permanent suppression.
- Document every suppression with evidence, owner, scope, and review date.
