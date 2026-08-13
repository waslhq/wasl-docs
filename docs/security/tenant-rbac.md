---
title: Tenant RBAC and routing
sidebar_position: 3
---

# Tenant RBAC and routing

Tenants isolate users, resources, deployments, credentials, usage, and audit. Fleets are named
placement and configuration scopes inside a tenant; a fleet name such as `prod-eu` has no implicit
privilege or production behavior. Use this guide when onboarding an operator, developer, viewer,
or consumer application.

## Prerequisites

- A PostgreSQL-backed Wasl control plane with the tenant schema applied.
- A super-admin or tenant-admin session for access changes.
- A trusted edge or local hostname strategy that preserves the tenant and fleet context.

## Studio workflow

1. Sign in through `POST /api/auth/login`; inspect the returned accessible tenant list.
2. Select exactly one tenant with `POST /api/auth/select-tenant`. The session is bound to that
   tenant for its 24-hour lifetime.
3. In **Users**, grant tenant-admin, developer, or viewer access. Reserve
   super-admin for platform-wide maintenance.
4. Create or select a fleet and attach runtimes, target servers, secrets, identity providers, and
   deployments. A fleet is a configuration boundary, not a second tenant.

## Runtime behavior

Wasl can resolve tenant context from a verified header, API key, subdomain, path, or configured
default. Prefer a credential or trusted ingress mapping. A client-controlled tenant header must not
override an authenticated session or signed credential. Data-plane routes use:

```text
http://<tenant-slug>.<fleet-slug>.localhost:<public-port>/<api-path>
```

The fleet segment is optional for the tenant's default fleet. Control-plane sessions and data-plane
credentials remain separate; a Studio session is not an API App key.

## Verify and troubleshoot

- Valid tenant + developer: author and deploy only within the selected tenant.
- Valid identity, wrong tenant: expect `403` and no resource or usage disclosure.
- Viewer attempting a mutation: expect `403`; the action should not create a partial deployment.
- Missing tenant context: expect a typed `401`/`400` response from the selected surface rather than
  a fallback to another tenant.

Check the selected tenant in Studio before retrying. If routing uses a wildcard hostname, verify
the ingress forwards the host unchanged and does not expose the private control port.

## Security boundary

Use least privilege and separate operator, developer, and consumer credentials. Do not copy session
cookies into API examples. Audit access grants and revocations, and rotate an App credential when
its owner or scope changes.

## Next step

Continue with [identity providers](identity-providers) for JWT/OAuth2 verification or [credential
lifecycle](credentials) for App keys and subscriptions.
