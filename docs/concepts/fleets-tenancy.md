---
title: Fleets and tenancy
sidebar_position: 3
---

# Fleets and tenancy

## Fleets are placement scopes

A fleet is the unified placement and configuration scope for a runtime type. Operators can name a
fleet `prod-eu`, `partner-api`, or `internal-only`; older `dev`, `staging`, and `prod` slugs remain
valid names, not special behavior. A fleet carries runtime members, target servers, secrets,
identity providers, variables, and deployments.

Fleet configuration merges a shared catalog with fleet-specific bindings. Fleet overrides win while
the base configuration fills gaps. Keep tenant-independent connection definitions in the catalog
and environment-specific endpoints and credentials in the fleet binding.

## Tenant resolution

Every resource is tenant-scoped. API traffic commonly uses:

```text
http://<tenant-slug>.<fleet-slug>.localhost:8090/<api-path>
```

The fleet segment is optional for the tenant's default fleet. Wasl also supports tenant resolution
through a header, API key, subdomain, path prefix, or a configured default. Credential-derived
tenant context wins over a client-supplied hint.

## RBAC roles

| Role | Scope |
| --- | --- |
| Super admin | Platform-wide access across tenants. |
| Tenant admin | Full CRUD within an assigned tenant. |
| Developer | Read and deploy within an assigned tenant; no user management. |
| Viewer | Read-only access to tenant resources and execution views. |

Studio sessions are database-backed, scoped to one tenant, and expire after 24 hours. A super admin
can switch tenant context without a new login. Tenant isolation applies to API, AI, Event, Worker,
MCP, Portal, analytics, and audit surfaces.

## Runtime registration

For a connected deployment, Studio creates a fleet and mints a one-time enrollment token. A runtime
claims the token, receives a long-lived credential, advertises its capabilities, heartbeats, and
pulls desired state. Treat enrollment tokens as secrets and rotate or revoke them through Studio.

## Next step

Use the [governance model](governance) to understand how identities and Products constrain a fleet,
then read [operations](../operations) before clustering runtimes.
