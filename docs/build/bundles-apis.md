---
title: Bundles and APIs
sidebar_position: 2
---

# Bundles and APIs

A bundle is the versioned unit Studio authors and deployments select. It groups APIs, Flows,
resources, targets, policies, policy sets, and optional event triggers. An API operation maps an
HTTP method/path to a Flow, direct proxy, or mock behavior.

## What belongs in a bundle

| Resource | Purpose | Runtime boundary |
| --- | --- | --- |
| `apis/` | HTTP method/path, name, Flow or proxy reference, policies | API Gateway |
| `flows/` | Flow(JS) source and bindings | API Gateway or Worker |
| `resources/` | Schemas, mappings, scripts, OpenAPI documents | Revision-local read-only assets |
| `targets/` | Bundle target names that point to fleet target servers | API/Flow egress |
| `policies/` | Policy definitions and attachment references | Policy Engine |
| `policy-sets/` | Reusable attachment groups | Bundle/API scope |
| `triggers/` | Kafka/event listener definitions | Worker listener owner |
| `bundle.yaml` / manifest | Bundle identity and metadata | Revision validation |

Authored Wasl bundle artifacts are YAML in the current pre-GA path. Treat generated revision files
as inspectable output, not as a second authoring interface.

## Create an API in Studio

1. Open **Bundles** and create a bundle with a stable name.
2. Add a Flow or import an OpenAPI document.
3. In **APIs**, define method, path, operation name, and Flow reference.
4. Add policies at the API or bundle scope. Prefer a Policy Set for a repeated baseline.
5. Add bundle targets for backend names used by Flow source.
6. Save, test in Studio, and create a revision.

The Studio test is a design-time check. It may use a default fleet or test context and does not
prove a consumer Product/Plan entitlement.

## Direct proxy APIs

A direct proxy forwards an operation to a target without a custom Flow. Use it when the upstream
contract and response can pass through unchanged. Still attach authentication, validation, limits,
and threat policies. A direct proxy does not bypass target server TLS or egress controls.

## Mock APIs

Mock APIs return an owner-authored example while a backend is unavailable. Keep mock behavior obvious
in the API description and do not describe it as production data. A mock revision still needs a
fleet deployment and consumer entitlement if it is called through the data plane.

## Revisions

Revisions are immutable, sequential snapshots. A revision captures the API/Flow/policy/target
resources together, so a deployment can be reproduced and rolled back. Editing a bundle after
creating revision `N` prepares a new revision; it does not mutate `N`.

## Imports and validation

OpenAPI import can create APIs, schemas, bundle targets, and optional mock/direct-proxy definitions.
Review every generated path and target before creating the revision. See [OpenAPI import](openapi-import).

## Common mistakes

- **API exists but returns `404`:** operation is not in the deployed revision or the hostname selects
  another tenant/fleet.
- **Flow calls the wrong backend:** bundle target name or fleet target binding is missing.
- **Policy appears ignored:** attachment stage or policy set scope is wrong; inspect the revision.
- **Import creates a surprising target:** inspect vendor extensions and generated target names before
  deployment.
- **Revision cannot deploy:** preflight found an unavailable adapter, target, runtime type, or policy
  field.

## Security boundary

Bundle source is tenant-scoped. Fleet bindings may contain secret references and must be protected by
tenant RBAC. Never commit credentials, private hostnames, or unreviewed generated OpenAPI examples.

## Next step

Read [Flow(JS)](flow-js) for executable behavior, then [deployments](deployments) for fleet placement.
