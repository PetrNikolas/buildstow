# Testing and Verification

## Test portfolio

Use the cheapest test that provides sufficient confidence:

1. Unit tests for domain rules, pure transformations, validation, and failure behavior.
2. Module/integration tests for persistence, framework adapters, queues, files, or external-service boundaries.
3. Contract tests for public APIs and third-party integrations.
4. End-to-end tests only for critical user journeys that cannot be covered reliably at lower levels.

Avoid a large slow end-to-end suite when module and contract tests provide the same evidence.

## Required Node scripts

Every Node project must define:

- `lint`
- `typecheck`
- `test`
- `build`
- `dev` for applications/services

The `test` script must be non-interactive in CI. Add separate scripts such as `test:watch`, `test:integration`, or
`test:e2e` when needed.

## Fast verification

During implementation run:

```bash
npm run lint
npm run typecheck
npm test
```

## Full verification

Before requesting review run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Also run integration, contract, migration, architecture, or security tests required by the changed surface.

## Test quality rules

- Test externally meaningful behavior, not private implementation details.
- Include regression tests for bug fixes.
- Include denied/unauthorized cases for protected operations.
- Include malformed, oversized, missing, duplicate, timeout, retry, and partial-failure cases where relevant.
- Control time, randomness, environment, network, and global state.
- Do not use real credentials or production data.
- Do not reduce assertion strength or delete a failing test to make a change pass.
- Keep fixtures minimal and clearly synthetic.

## Evidence

The PR must state exact commands and outcomes. A screenshot, agent statement, or green AI review is not a substitute for
command output from the current revision. When a command cannot run, document the reason and remaining uncertainty.
