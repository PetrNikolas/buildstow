# Superpowers Artifacts

Use this directory for reviewed design specifications and implementation plans produced through the Superpowers
workflow. Repository security and governance remain defined by `/SECURITY.md` and `/AGENTS.md`.

The August 2026 specifications and plans are retained as historical design and delivery evidence. Their legacy execution routing and dispatch integration are superseded by the 2026-12-13 human-guided Linear-first policy in `/AGENTS.md` and `docs/development/agent-workflow.md`. Do not execute historical plans to restore retired automation.

## Structure

- `specs/` — approved problem definition, requirements, architecture, boundaries, and acceptance criteria.
- `plans/` — executable task-by-task implementation plans derived from an approved specification.

## Gates

1. Explore repository context before proposing a design.
2. Obtain owner approval for the design before implementation planning.
3. Self-review specifications for ambiguity, contradictions, unnecessary complexity, and missing security context.
4. Derive an implementation plan with exact files, commands, verification, and independently reviewable tasks.
5. Execute in an isolated branch/worktree.
6. Verify results before claiming completion.
7. Human review controls merge, release, deployment, and residual-risk acceptance.

Use `docs/development/task-contract.md` for sensitive, destructive, or trust-boundary-changing work and
`docs/architecture/adr/0000-template.md` when the work requires a lasting architecture decision.
