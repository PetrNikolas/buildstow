# Tech Stack

The maintainer-specific development stack is intentionally separated from the repository-wide agent contract.
See [`docs/maintainer/tech-stack.md`](docs/maintainer/tech-stack.md) for the current tools, decision rules, costs,
and review pipeline.

Repository agents must follow [`AGENTS.md`](AGENTS.md) and [`SECURITY.md`](SECURITY.md); they must not treat personal
tooling or subscriptions as project dependencies.

Buildstow product stack and gate-dependent decisions: [v4 architecture](docs/superpowers/specs/2026-12-17-cloud-agent-platform-design.md). The inherited npm/Node CI contract applies until an explicitly accepted ADR and CI migration.
