---
title: Runtime deployment and upgrades
sidebar_position: 10
---

# Runtime deployment and upgrades

Deployment is a database operation, not a file copy. `bundle_deployments` records the revision
intended for a fleet; `runtime_deployments` is a derived placement projection consumed by pull
agents or shared-fs runtimes. Promote by deploying the same revision to the next fleet; there is no
separate `/deploy` or `/promote` route.

## Safe rollout

1. Build an immutable bundle or AI route revision and run [preflight](../build/deployments).
2. Deploy to a disposable or canary fleet and verify readiness, policy, entitlement, and trace.
3. Promote the same revision to the next fleet using the Studio deployment workflow.
4. Observe analytics and logs; keep the previous revision available for rollback.
5. Roll back by selecting the known-good revision and confirm the runtime projection reconciles.

## Runtime upgrades

Coordinate database fragments, Studio, Portal, runtime images, adapter/plugin compatibility, and
configuration changes. Drain or pause Worker listeners before replacing the owner. For MCP, verify
served protocol revision and external-egress compatibility before scaling replicas.

## Verify and failure modes

- Preflight rejects: fix missing target, secret, policy, provider, or fleet binding before deploy.
- Desired state differs from runtime: inspect reconciliation and runtime identity; do not edit the
  derived row directly.
- Rollback changes no traffic: check that the selected revision is deployed to the requested fleet
  and that the runtime has refreshed its projection.
- Upgrade starts with insecure mode: stop and restore the production profile; do not use the
  umbrella to bypass a migration or credential gate.

## Next step

Read [bundles and APIs](../build/bundles-apis), [database operations](database), and the [rollback
section in the HTTP tutorial](../tutorials/http-api).
