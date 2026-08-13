---
title: Developer Portal
sidebar_position: 4
---

# Developer Portal

Portal is the consumer-facing control-plane experience on backend port `9091`. It presents published
catalogs, App onboarding, credentials, OAuth client credentials, interactive API testing, and usage.
Studio remains the operator surface for Products, Plans, fleet deployments, policy configuration, and
audit review.

## Consumer onboarding

1. Open the Portal base URL supplied by the operator.
2. Sign in and select the tenant you are allowed to use.
3. Browse the API/AI/Event/MCP catalog and open a published Product.
4. Choose an available Plan and submit/complete subscription approval if required.
5. Create an App or use an assigned App.
6. Generate an API key or OAuth client credential. Copy secret values once into a private secret
   store; Portal should not be treated as a password vault.
7. Use the interactive tester or a local shell with the correct tenant/fleet hostname.

## API keys

Portal-generated API keys are App credentials. Send them in `x-api-key` unless the published policy
explicitly selects another header. Query parameters are discouraged and disabled by the default API
key policy. A key identifier shown in Portal is not the secret value.

## OAuth client credentials

The Portal also hosts the `wasl_internal` authorization server for configured OAuth flows. Operators
must set production key encryption and base URL controls before relying on it. Consumers use the
issued bearer with the target gateway; they do not call internal control ports.

```bash
OAUTH_TOKEN="<portal-issued-access-token>"
curl -sS "http://<tenant-slug>.<fleet-slug>.localhost:8090/<api-path>" \
  -H "Authorization: Bearer ${OAUTH_TOKEN}"
```

## Interactive testing

The Portal tester uses the published OpenAPI spec and a CORS proxy where configured. It is useful for
checking a subscription and response shape, but it does not replace a production client or verify
backend performance. Do not paste real production secrets into a browser form unless the operator's
security policy explicitly permits it.

## Usage and limits

Portal usage views are derived from gateway/usage stores and retention settings. A displayed count is
observable evidence for the selected period, not an SLA or billing guarantee. Plan limits can be
enforced before a request reaches a Flow/provider; inspect the trace for the exact decision.

## Consumer failure modes

| Symptom | Action |
| --- | --- |
| Product not visible | Confirm tenant, publication status, and catalog audience. |
| Subscription pending | Check operator approval and App status; do not retry credential issuance indefinitely. |
| Key rejected `401` | Use the secret value, correct header, active App, and intended tenant/fleet host. |
| `403` after successful login | Compare Plan selector/subscription with requested surface. |
| OAuth token rejected | Check issuer/audience/expiry/provider mode and Portal base URL. |
| Tester CORS error | Use a local client or have the operator configure the published CORS policy. |

## Security boundary

Portal is not a bypass around Studio governance. A consumer can use only published, subscribed,
policy-authorized surfaces. Keep Portal backend `9091` and Studio `9090` off public data-plane ingress
unless the deployment explicitly fronts them with protected management access.

## Next step

Read [entitlement resolution](entitlements), then the [API Gateway guide](../gateways/api) or
[MCP guide](../gateways/mcp) for wire examples.
