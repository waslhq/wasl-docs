---
title: Operations
sidebar_position: 1
---

# Operations

Operate Wasl as a set of explicit contracts. Start with the production profile, keep internal
control ports private, and make database, Redis, egress, and credential assumptions visible in the
deployment configuration.

- [Production safety](production) — fail-closed runtime inputs, cluster posture, migrations, and deployment checks.
- [Analytics and observability](analytics) — dashboards, metrics, traces, logs, cost, and evidence boundaries.
- [Fleets and health](fleets) — runtime registration, preferred probes, and desired-state checks.
- [Database operations](database) — bootstrap, explicit migrations, backup, restore, and pools.
- [Clustering and Redis](clustering) — honest multi-replica state and rollout checks.
- [Deployment and upgrades](deployment-upgrades) — promote, rollback, projection reconciliation, and runtime changes.
- [Logs, alerts, and SLOs](logs-alerts) — structured sinks, dead-letter export, and alert design.
- [Troubleshooting](troubleshooting) — status-first triage across gateways and control plane.

## Operational principles

- Deployment intent is stored in PostgreSQL; runtime placement is derived from that intent.
- One replica can run without Redis when cluster mode is unset; declared multi-replica mode refuses
  to start if Redis is unreachable.
- Production data planes require an external secret-encryption key and control-plane token; the
  development insecure umbrella is refused when a runtime requires the database.
- TLS normally terminates at the edge. Native runtime TLS and mTLS are opt-in for direct exposure or
  internal mTLS.

## Security boundary

Security and identity are a dedicated section. Read the [security overview](../security) for tenant
RBAC, identity providers, credentials, certificates, egress, and incident response.

## Next step

Before exposing a new fleet, read [Production safety](production), the [security overview](../security),
and the [ports reference](../reference/ports) in the same change review.
