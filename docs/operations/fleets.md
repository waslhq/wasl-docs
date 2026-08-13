---
title: Fleets, runtime registration, and health
sidebar_position: 7
---

# Fleets, runtime registration, and health

A fleet is the unified placement and configuration scope for runtimes, target servers, secrets,
identity providers, and bundle or AI-route deployments. Operators choose fleet names freely; legacy
`dev`, `staging`, and `prod` slugs have no special behavior.

## Studio workflow

1. Create a fleet in Studio and record its tenant, purpose, owner, and allowed runtime types.
2. Register one or more API, AI, Event, Worker, or MCP runtimes with an enrollment identity.
3. Attach target servers, provider profiles, adapter configuration, egress references, and identity
   providers at fleet scope.
4. Deploy a revision and confirm the runtime reports the desired state before opening traffic.

## Health probes

Use public liveness/readiness probes at the edge or platform orchestrator. Keep each runtime's
control port (`8190`–`8194`) private; `/control/health` is a compatibility alias, not the preferred
new probe. A ready runtime can still reject a request because a bundle, plan, policy, or credential
is not entitled.

```bash
curl --fail-with-body "http://<runtime-host>:8090/health/live"
curl --fail-with-body "http://<runtime-host>:8090/health/ready"
```

Use the matching public port for AI, Event, Worker, or MCP. Do not expose the control health route
as a consumer endpoint.

## Failure modes

- Runtime registered but not ready: inspect database, secret, control-token, egress, or Redis gates.
- Fleet shows deployed but runtime has no artifact: compare deployment intent and derived runtime
  projection; reconcile rather than copying files by hand.
- Requests route to the wrong fleet: inspect host mapping, default fleet, and ingress preservation.

## Next step

Follow [deployments](../build/deployments), then review [clustering](clustering) before adding a
second replica.
