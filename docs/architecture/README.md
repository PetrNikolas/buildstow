# Architecture

## Buildstow product architecture

[V4 design](../superpowers/specs/2026-12-17-cloud-agent-platform-design.md) · [Sandbox](02-sandbox.md) · [Provider gateway](03-agent-providers-gateway.md) · [Domain/API lifecycle](04-domain-api-lifecycle.md) · [ADR register](../research/11-evidence-adrs.md). Owner-selected requirements are fixed; the AWS Fargate/PostgreSQL/SQS/LiteLLM architecture is proposed, gated at G0 and independently verified before production. Distinct execution plane and private brokers are justified by tenant security and durable job semantics, not by microservice preference.

## System diagram

![Buildstow v4 deployment and trust boundaries](diagrams/buildstow-v4.svg)

[Full-size SVG](diagrams/buildstow-v4.svg) · [Editable DOT source](diagrams/buildstow-v4.dot).

Regenerate from the repository root with Graphviz:

```sh
dot -Tsvg docs/architecture/diagrams/buildstow-v4.dot -o docs/architecture/diagrams/buildstow-v4.svg
```

The diagram is a visualization of the proposed v4 baseline, not evidence that any service has been provisioned. Native provider routing remains conditional on supplier approval, security and compatibility; no unrestricted direct egress or shared credentials.

## Default: modular monolith

The default architecture is one deployable application with explicit internal modules. This minimizes operational
cost and coordination while retaining the option to extract a component later.

A module should have:

- one business capability or cohesive technical responsibility;
- a documented public interface;
- internal implementation details not imported by other modules;
- tests at its public boundary;
- explicit ownership of its data and invariants.

Prefer dependency flow from delivery/infrastructure toward application/domain contracts, not the reverse. Framework,
transport, persistence, and vendor SDK details should not leak through module boundaries without a deliberate reason.

## When extraction is justified

Create a separately deployable service only when at least one measured need cannot be handled reasonably inside the
modular monolith:

- independent scaling with material cost or reliability benefit;
- security or compliance isolation;
- independent ownership and release cadence;
- failure isolation with a defined SLO;
- hard technology/runtime constraint;
- data residency or network boundary requirement.

"The code is large", "microservices are scalable", or "different modules exist" are not sufficient reasons.
Before extraction, define API ownership, data ownership, consistency model, failure handling, observability, deployment,
rollback, and the additional operating cost.

## Architecture decision records

Use `docs/architecture/adr/0000-template.md` for decisions that affect module boundaries, persistence, external
services, public APIs, security properties, deployment, or significant irreversible cost.

Accepted ADRs are immutable. Supersede an old ADR with a new one rather than rewriting history.
