---
title: Production safety
sidebar_position: 2
---

# Production safety

`WASL_PROFILE=production` is an enforceable boot contract for the data-plane runtimes. It validates
required controls before binding the public or control socket and reports missing control names
without printing secret values.

## Common contract

Every production data plane needs:

- `WASL_SECRET_ENCRYPTION_KEY` with exactly 64 hexadecimal characters, supplied externally.
- `CONTROL_AUTH_TOKEN` (or the API Gateway override) for the control API.
- `WASL_DEV_INSECURE` unset or `false`.
- A reachable PostgreSQL database.
- An explicit cluster posture. Multiple replicas require cluster mode and reachable Redis.

## Runtime-specific gates

| Runtime | Required posture |
| --- | --- |
| API Gateway | Database required; unauthenticated routes must be explicitly public. |
| AI Gateway | Database and route authentication required; governance and provider egress fail closed; an egress allowlist is required. |
| Event Gateway | Database required; ungoverned smoke routes disabled. |
| Worker | Persistent job database required by construction. |
| MCP Gateway | Database, bearer, and credential gates required; a separate MCP egress allowlist is required. |

AI and MCP allowlists are intentionally separate. A host approved for model-provider egress is not
implicitly approved for MCP egress. Use the neutral shared alias only when that coupling is an
explicit operator decision.

## Database and migrations

Fresh installs use a consolidated bootstrap. Upgrades use ordered SQL fragments through the explicit
migration runner; boot-time auto-apply is not wired. Back up before applying fragments, verify
checksums, and rehearse restore and row-parity checks in a throwaway database.

Front PostgreSQL with PgBouncer in production and retain the tenant-GUC reset and prepared-statement
safeguards documented by the deployment chart.

## Cluster honesty

`GATEWAY_CLUSTER_MODE=true` means the node depends on Redis for shared rate-limit, quota, circuit, and
cache state. Every node in a cluster must declare it. A node that cannot reach Redis refuses to start;
do not call a collection of node-local instances a cluster.

## Deployment review

For Kubernetes, keep replica counts, HPA, Redis, external PostgreSQL, secret references, and egress
allowlists in one reviewed values overlay. The chart refuses several unsafe combinations, including
multiple replicas without cluster mode and production data planes without external secret references.

## Next step

Use [Security baseline](security) for identity and transport controls, then check the [ports reference](../reference/ports)
before writing firewall rules.
