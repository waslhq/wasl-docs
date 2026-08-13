---
title: Security baseline
sidebar_position: 3
---

# Security baseline

Wasl's secure-by-default posture is a set of independent controls. Keep the defaults unless a
development test explicitly opts out, and document each exception with its scope and expiry.

## Identity and tenant isolation

- Use database-backed sessions and tenant-scoped RBAC.
- Resolve tenant context from a verified credential or trusted routing boundary, not a client header
  that can be spoofed.
- Give developers only deploy and read access they need; reserve user and tenant management for
  tenant admins and super admins.
- Treat App credentials, runtime enrollment tokens, OAuth client secrets, and provider references as
  secrets. Store values in a vault or secret reference, never in a bundle or docs page.

## Control-plane and data-plane boundaries

Bind control APIs to loopback or a private network and require `CONTROL_AUTH_TOKEN` when they are
reachable off-host. The public data plane should sit behind an ingress, load balancer, or mesh. Keep
the Studio and Portal management ports out of consumer-facing firewall rules.

## Transport and egress

TLS terminates at the edge by default. Native TLS uses `HTTPS_PORT` and keystore/truststore settings;
native mTLS can require a verified client certificate, which is surfaced to the request as
`auth.mtls`. AI and MCP provider/upstream egress is HTTPS-only and blocks private or loopback
addresses unless the operator opts in with an allowlist.

## Policies and secrets

Use the unified policy engine for authentication, validation, rate limiting, threat controls, and
AI governance. Reference external secrets from policies and provider profiles. Secret audit entries
record the action and identity but never the secret value.

## OAuth and MCP

The Portal hosts the `wasl_internal` OAuth authorization server, JWKS, and OIDC discovery. In
production, require a verified bearer for MCP, require credentials, and keep the MCP egress allowlist
separate from the AI allowlist. Review external MCP catalogs after drift and freeze or revoke the
identity that actually appears in the credential, not a friendly label.

## Audit and evidence

Privileged control-plane actions are written to immutable, tenant-scoped audit rows. Correlation IDs
connect data-plane and Worker activity; AI evaluation and provenance records should contain digests
and metrics, not raw prompts or outputs. Retention settings must match the legal and operational need
for each tenant.

## Next step

Review [MCP governance](../governance/mcp-governance) and [AI governance](../governance/ai-governance),
then run [Verify and troubleshoot](../getting-started/verify) with an operator-only trace path.
