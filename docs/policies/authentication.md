---
title: Authentication policies
sidebar_position: 4
---

# Authentication policies

Authentication answers **who is calling**. Product/Plan enforcement answers **whether that identity
may use this surface**. Configure both deliberately; a valid JWT or API key is not automatically an
entitlement.

## Choose a credential mode

| Mode | Best fit | Operator prerequisite | Consumer header |
| --- | --- | --- | --- |
| App API key | Portal-managed API consumers | App, Product/Plan, subscription | `x-api-key: <key>` |
| Basic App credentials | Legacy clients that cannot carry a key header | App client ID/secret | `Authorization: Basic <base64>` |
| JWT | Local signature validation and claims | Tenant Identity Provider/JWKS | `Authorization: Bearer <token>` |
| OAuth2 | Introspection, JWKS, hybrid, or Wasl internal AS | Provider profile and credential | `Authorization: Bearer <token>` |
| mTLS | Certificate-bound service identities | CA/certificate registry and edge TLS | Client certificate |

Never put a static credential in policy configuration. Use an App, Identity Provider, certificate,
or secret reference.

## Studio workflow

1. Create/select the tenant and Product/Plan.
2. Register an Identity Provider in **Security → Identity Providers** when using JWT/OAuth2.
3. Add the auth policy to an API/route at `proxy.request`.
4. Set `enforceProductPlan: true` unless the surface is intentionally anonymous and the owner has
   documented the risk.
5. Save a revision, deploy to a test fleet, and invoke with a placeholder credential substituted
   locally.

## API key and Basic Auth

App keys are hashed in storage and shown once. Prefer the `x-api-key` header; query parameters are
   disabled by default because URLs leak into logs and referrers.

```bash
API_BASE_URL="http://<tenant-slug>.<fleet-slug>.localhost:8090"
APP_API_KEY="<portal-issued-app-api-key>"
curl -sS "${API_BASE_URL}/<api-path>" -H "x-api-key: ${APP_API_KEY}"
```

Basic Auth resolves active App credentials and is useful only when a client cannot use a key header:

```bash
APP_CLIENT_ID="<app-client-id>"
APP_CLIENT_SECRET="<app-client-secret>"
curl -sS "${API_BASE_URL}/<api-path>" \
  -u "${APP_CLIENT_ID}:${APP_CLIENT_SECRET}"
```

The placeholders above are intentionally not runnable until replaced in a private shell.

## JWT and OAuth2

Identity Providers are tenant-scoped and shared by API, AI, and MCP validation. The policy references
the canonical `provider_key`; issuer, audience, JWKS/introspection URL, allowed algorithms, and
provider credentials belong to the provider record.

Use JWT when local signature validation is sufficient. Use OAuth2 introspection when immediate token
status/revocation matters, or hybrid when local validation can be followed by introspection. Set
`requiredScopes`, audience mode, and `enforceProductPlan` explicitly.

```json
{
  "type": "auth.oauth2",
  "providerRef": "<tenant-provider-key>",
  "requiredScopes": ["orders:read"],
  "scopeMatchMode": "all",
  "audienceMode": "provider_default",
  "requireBearerToken": true,
  "enforceProductPlan": true
}
```

Outbound JWKS/introspection calls are SSRF-guarded and keys/tokens are bounded in cache. A provider
credential that is missing, expired, or revoked should fail closed.

## mTLS

Use a certificate registry reference or trusted CA, validate expiry, and bind the certificate to an
App when Product/Plan enforcement is required. The edge may terminate TLS and forward a verified
certificate attribute; do not trust an arbitrary client-supplied certificate header.

```json
{
  "type": "auth.mtls",
  "requireClientCert": true,
  "validateExpiration": true,
  "trustedCertificateRefs": ["<certificate-registry-ref>"],
  "appBindingMode": "thumbprint_sha256",
  "enforceProductPlan": true
}
```

Certificate revocation checking is reserved and not yet enforced by this policy; state that limit in
your threat model.

## Debugging authorization

Inspect the trace in this order:

1. credential parser and header name;
2. provider/CA resolution;
3. token signature/claim/certificate validity;
4. App and tenant resolution;
5. Product/Plan subscription and scope;
6. downstream policy or route decision.

| Status | Meaning |
| --- | --- |
| `401` | Missing, malformed, expired, revoked, or cryptographically invalid credential |
| `403` | Identity is known but subscription, scope, App binding, or policy denies |
| `429` | Plan or policy rate/quota cap |
| `503` | Provider/secret/certificate dependency unavailable or fail-closed readiness |

## Security boundary

Headers are untrusted until parsed and verified. Tenant resolution must come from a verified
credential or trusted routing boundary, not a spoofable header. Keep control ports private and avoid
logging raw credentials or tokens.

## Next step

Read [identity providers](../security/identity-providers), then [entitlement resolution](../publish/entitlements)
to distinguish authentication from publication access.
