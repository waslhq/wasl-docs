---
title: Build and integrate
sidebar_position: 2
---

# Build and integrate

Use these pages to author a deployable Wasl artifact, connect it to fleet configuration, and verify
what the runtime will execute.

- [Bundles and APIs](bundles-apis) — bundle layout, APIs, direct proxy, mock APIs, imports, and
  immutable revisions.
- [Flow(JS)](flow-js) — bindings, target calls, adapters, blocks, errors, and debugging.
- [Target servers](target-servers) — tenant catalog vs fleet bindings, health, TLS, and secret
  references.
- [Deployments](deployments) — preflight, deploy, promote, rollback, undeploy, history, and runtime
  desired-state projection.
- [OpenAPI import](openapi-import) — import validation, generated artifacts, targets, and follow-up
  review.

## The build loop

1. Author bundle resources in Studio for one tenant.
2. Bind environment-specific targets, adapters, identity providers, and secrets to a fleet.
3. Create an immutable revision.
4. Preflight and deploy the revision to a runtime fleet.
5. Publish the surface through a Product and Plan.
6. Verify with an App credential and a trace before promotion.

The loop is intentionally database-driven. A file appearing on disk is not evidence that a runtime
will serve it.

## Next step

Follow [Bundles and APIs](bundles-apis) for a synchronous API, or jump to the [HTTP API tutorial](../tutorials/http-api)
for the complete publish path.
