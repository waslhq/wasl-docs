---
title: Identity providers, JWT, and OAuth2
sidebar_position: 4
---

# Identity providers, JWT, and OAuth2

Wasl can verify API keys, JWTs, OAuth2 access tokens, and mTLS identities at the policy and gateway
boundary. The Portal also hosts the `wasl_internal` OAuth authorization server with JWT issuance,
JWKS, and OIDC discovery. Choose one issuer per integration and document its tenant scope; do not
mix a development issuer with a production audience.

## Prerequisites

- An identity provider with a stable issuer URL, audience, signing keys, and rotation process.
- A tenant-admin session to create an identity-provider reference in Studio.
- A secret reference for client credentials; never paste a client secret into a bundle or policy
  JSON committed to source control.

## Studio workflow

1. Open **Security → Identity providers** for the target tenant.
2. Register the issuer, JWKS or introspection endpoint, allowed audiences, and claim-to-subject
   mapping. Keep the provider reference tenant-scoped and bind it to a fleet only when needed.
3. Attach the provider to an API, AI route, MCP server, or Portal application through an
   authentication policy or Product/Plan contract.
4. Publish a revision and test an allowed and rejected token before deploying to a shared fleet.

## Runtime behavior

JWT verification checks the signature, issuer, audience, expiry, and configured claims before the
request reaches a Flow or provider. OAuth2 introspection or JWKS refresh is bounded by the provider
configuration; an unavailable verifier must fail closed for protected routes. Portal client
credentials produce tokens whose issuer is `PORTAL_BASE_URL`; the signing key is protected by the
Portal key-encryption configuration.

Example placeholder policy reference:

```json
{
  "type": "auth.jwt",
  "config": {
    "issuer": "https://idp.example.invalid/tenant/<tenant-slug>",
    "audience": "wasl-api",
    "jwksUri": "https://idp.example.invalid/.well-known/jwks.json",
    "requiredClaims": {"tenant": "<tenant-slug>"}
  }
}
```

## Verify and troubleshoot

- `401`: inspect `Authorization: Bearer <token>`, issuer, audience, expiry, and JWKS reachability.
- `403`: the token is valid but its tenant, role, plan, or grant is not entitled to the resource.
- Key rotation failures: verify the new JWKS is reachable before removing the old signing key.
- Portal token failures: verify `PORTAL_BASE_URL` matches the registered issuer and the Portal key
  encryption key is present in production.

Use a decoded token only in a protected operator environment; redact it from tickets and traces.

## Security boundary

An identity provider proves who the caller is; it does not grant a Product, Plan, App, MCP grant, or
fleet deployment by itself. Resolve entitlement after authentication and record only safe subject,
issuer, and decision metadata in evidence.

## Next step

Pair this guide with [Products and Plans](../publish/products-plans) and [Portal onboarding](../publish/portal),
then define [credential rotation](credentials) before enabling production traffic.
