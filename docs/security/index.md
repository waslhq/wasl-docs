---
title: Security and identity
sidebar_position: 1
---

# Security and identity

Wasl security is a set of enforceable boundaries around identity, tenant context, transport,
egress, secrets, and evidence. The control plane (Studio and Portal) decides who may publish or
consume a resource; the data plane applies that decision on every request. Read this section with
the [production safety profile](../operations/production), because a secure configuration is part
of the runtime contract rather than a post-deployment checklist.

## Choose a task

- [Threat model and shared responsibility](threat-model) — identify what Wasl, the edge, and your
  team each protect.
- [Tenant RBAC and routing](tenant-rbac) — create least-privilege access and preserve tenant
  isolation.
- [Identity providers](identity-providers) — configure JWT, OAuth2, Portal JWKS, or OIDC discovery.
- [Credential lifecycle](credentials) — issue, rotate, revoke, and trace App and operator
  credentials.
- [mTLS and certificates](mtls-certificates) — require client certificates at the edge or runtime.
- [Secrets and vault references](secrets) — keep provider, adapter, and signing material outside
  bundles.
- [Egress and SSRF controls](egress) — approve model and external-MCP destinations explicitly.
- [Audit and incident response](audit-incident) — use immutable actions and correlation IDs during
  an investigation.
- [Validation and threat policies](../policies/validation-threat) — configure CORS, size/schema
  validation, WAF, bot/reputation, structural threat, and masking controls.

## Security boundary at a glance

1. The edge terminates TLS and forwards only the intended public data-plane port.
2. The runtime resolves a tenant and fleet, authenticates the caller, and evaluates attached
   policies before invoking a target, provider, adapter, or upstream MCP server.
3. Studio and Portal management APIs remain private and require an authenticated session or
   operator token.
4. Audit rows and trace evidence describe the action without storing raw secret values.

## Verify before production

Use a non-production tenant to confirm a valid request, a missing credential (`401`), a valid
credential without a plan or scope (`403`), and an unapproved egress destination. Confirm control
ports are unreachable from the consumer network, then inspect the audit row and correlation trace.
Do not treat a successful local smoke test as proof of a production topology or SLA.

## Next step

Start with the [threat model](threat-model), then follow the identity guide that matches your
deployment. For runtime ports and private control surfaces, see [Ports](../reference/ports).
