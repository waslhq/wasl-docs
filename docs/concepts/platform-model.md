---
title: Platform model
sidebar_position: 2
---

# Platform model

Wasl separates management from request execution. Studio and Portal are the control plane; the API,
AI, Event, Worker, and MCP runtimes are independent data-plane processes. This keeps long-running
LLM calls, event streams, and background jobs from sharing the same failure domain as synchronous
HTTP APIs.

```mermaid
flowchart LR
  Studio[Studio control plane] -->|author revisions and deployments| Postgres[(PostgreSQL source of truth)]
  Portal[Developer Portal] -->|products apps and credentials| Postgres
  Postgres --> Fleet[Named fleet placement]
  Fleet --> API[API Gateway 8090]
  Fleet --> AI[AI Gateway 8092]
  Fleet --> Event[Event Gateway 8091]
  Fleet --> Worker[Worker 8093]
  Fleet --> MCP[MCP Gateway 8094 Preview]
  API --> Targets[Targets adapters and flows]
  AI --> Providers[Approved model providers]
  Event --> Broker[Kafka compatible broker]
  Worker --> Jobs[Durable jobs and DLQ]
  MCP --> API
```

## Control plane

- **Studio** on port `9090` authors bundles, flows, AI routes, event endpoints, MCP servers,
  Products, Plans, fleets, and runtime registrations.
- **Portal** on port `9091` provides the developer catalog, App and subscription workflows, API
  credentials, usage views, and the `wasl_internal` OAuth authorization server.
- PostgreSQL stores tenant-scoped metadata, deployment intent, plan snapshots, audit rows, and
  governance records.

## Data plane

Each runtime has a public HTTP port and an internal control port. The control port is for health,
reload, registration, and metrics; it is not a consumer ingress surface. Runtime selection is a
deployment and fleet decision, not a route-level process switch.

## Artifacts and revisions

Bundles contain API definitions, Flow(JS), resources, targets, policies, and optional triggers. A
revision is an immutable snapshot. A deployment record binds a revision to a fleet; rollback moves
the fleet pointer to an earlier revision, and promotion deploys the same revision number to another
fleet. `runtime_deployments` is a derived placement projection used by runtime agents.

## Flow execution

The API Gateway resolves tenant and fleet, matches the deployed API, runs pre-flow policies, executes
Flow(JS) through GraalJS, then runs post-flow policies. Flow bindings include `request`, `response`,
`http`, `adapters`, `blocks`, `flow`, `context`, and `console`.

## Next step

Read [fleets and tenancy](fleets-tenancy) before deploying, then follow the [API Gateway guide](../gateways/api).
