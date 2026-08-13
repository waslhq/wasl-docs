---
title: Deployments and revisions
sidebar_position: 5
---

# Deployments and revisions

Wasl separates authored revisions from fleet placement. `bundle_deployments` is the intent source of
truth for API bundles; `runtime_deployments` is the derived desired-state projection that a runtime
agent reads. Operators edit intent through Studio, not the projection table or runtime filesystem.

```mermaid
flowchart LR
  Bundle[Saved bundle] --> Revision[Immutable revision]
  Revision --> Preflight[Preflight checks]
  Preflight --> Intent[bundle_deployments intent]
  Intent --> Reconcile[Studio reconciliation]
  Reconcile --> Projection[runtime_deployments projection]
  Projection --> Agent[Runtime pull or shared-fs loader]
  Agent --> Health[Runtime health and revision]
  Health --> History[Deployment history]
  History --> Rollback[Rollback or undeploy]
  Rollback --> Intent
```

## Preflight

Preflight validates the selected revision against the fleet and runtime type. Review at least:

- target server and adapter bindings;
- Flow/resource references and policy configuration;
- runtime type (`api-gateway`, `ai-gateway`, `event-gateway`, `worker`, `mcp-gateway`);
- required database/Redis/secret/certificate controls;
- conflicting deployment or revision state.

Preflight is a decision aid, not a guarantee that a backend stays healthy after deployment.

## Deploy

In Studio **Deployments** select bundle name, revision number, and fleet slug. The public operation
is a database transaction that records desired placement. Runtime reconciliation then loads the
revision according to the fleet distribution mode (`shared-fs` or `pull`).

Use the Studio **Deployments** workspace for preflight. Select the bundle, revision, and fleet,
then run **Preflight** before choosing **Deploy**. The underlying Studio route is
`POST /api/deployments/preflight`; it requires the authenticated Studio session created by login
and tenant selection, not a data-plane bearer token or App key. Keep automation behind the same
session-cookie flow and do not paste operator credentials into shared scripts.

## Promote

Promotion means deploying the same revision number to the next fleet after its preflight and review.
There is no separate `/deploy` or `/promote` route. The deployment operation is the same; the fleet
slug changes.

## Roll back

Rollback selects a previous known-good revision for a fleet. Keep the failed revision and trace for
evidence. A rollback does not mutate either revision or rewrite history.

## Undeploy

Undeploy removes the placement intent for a fleet. It does not delete the bundle or revision. Confirm
that no consumer Product/Plan should still route traffic before undeploying.

## History and desired state

Use deployment history to compare intent, actor, revision, fleet, and status. If the runtime serves
an unexpected revision:

1. Compare `bundle_deployments` intent in Studio history.
2. Check reconciliation and `runtime_deployments` projection status.
3. Check runtime heartbeat and loader logs.
4. Do not hand-edit the projection or copy revision files into a running node.

## Failure modes

| Symptom | Boundary | Action |
| --- | --- | --- |
| Preflight rejects | Missing/invalid resource or runtime gate | Fix the source artifact or fleet binding. |
| Deploy accepted but runtime unchanged | Reconciliation/heartbeat lag or failure | Inspect projection and runtime agent status. |
| Promote serves wrong backend | Fleet target layering | Compare target server binding in the destination fleet. |
| Rollback unavailable | No prior successful deployment | Deploy a reviewed known-good revision explicitly. |
| Undeploy leaves consumer success | Another fleet/host serves the request | Check hostname resolution and all active fleets. |

## Next step

Use [target servers](target-servers) to fix fleet configuration, then complete the [HTTP API tutorial](../tutorials/http-api).
