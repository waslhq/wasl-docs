---
title: Target servers and fleet bindings
sidebar_position: 4
---

# Target servers and fleet bindings

Target servers keep backend endpoints and credentials out of Flow source. A bundle target is a
logical name; a fleet target server is the environment-specific URL and secret binding that resolves
it at runtime.

## Two layers

| Layer | Owned by | Contains | Changes when |
| --- | --- | --- | --- |
| Bundle target | Tenant author | Logical name such as `crm-target`, optional target policy defaults | The integration contract changes |
| Fleet target server | Fleet operator | URL, TLS trust, credential reference, health/timeout settings | The environment or backend changes |

This is why a single immutable API revision can move from a test fleet to a production fleet without
editing JavaScript. The target name must exist in the bundle and its fleet binding must be present.

## Studio workflow

1. Open **Integrations → Target Servers** and choose the tenant/fleet scope.
2. Create a target server with an HTTPS URL and an owner-readable name.
3. Select the authentication mode and a secret/provider reference.
4. Configure connection/read timeout and TLS trust/certificate references.
5. Run the health/connection check from the intended fleet.
6. Open the bundle and add a bundle target that points to the target server.
7. Use the target name in Flow source and create a new revision.

Target health validates the configured endpoint from the control/runtime context. It does not prove
that every API path, method, policy, or downstream permission works.

## TLS and egress

TLS normally terminates at the edge for public ingress. Native target TLS and mTLS require the
configured keystore/truststore or certificate references. Private/loopback targets are rejected by
the egress guard unless an explicit operator allowlist permits them. Keep production exceptions
reviewed and tenant-scoped.

## Fleet promotion

Create a target server binding in each fleet before promotion. Use the same logical target name and
different fleet URL/secret reference. Never copy a development target file into production or point
production at a development database by accident.

## Failure modes

| Symptom | Cause | Action |
| --- | --- | --- |
| `target not found in bundle` | Flow logical name differs | Compare Flow name and bundle target. |
| `target server not found in fleet` | No binding for selected fleet | Add the fleet binding, then create a revision/deploy. |
| Health `401` | Upstream credential wrong/expired | Rotate the secret reference and retest; do not expose value. |
| TLS handshake failure | Trust/hostname/certificate mismatch | Verify truststore/cert refs and upstream hostname. |
| Private address rejected | SSRF/egress guard | Use an approved edge address or reviewed allowlist exception. |
| Works in one fleet only | Layering drift | Compare fleet bindings, not Flow source. |

## Next step

Use [Flow(JS)](flow-js) to call a target and [deployments](deployments) to move the revision safely.
