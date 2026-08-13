---
title: Credential lifecycle and incident response
sidebar_position: 5
---

# Credential lifecycle

Credentials bind a caller to an App, subscription, operator session, or runtime identity. Treat
every value as secret material even when the surrounding resource is public. This page covers the
repeatable rotate, revoke, trace, and reauthorization tasks for API keys, OAuth clients, and MCP
bearer identities.

## Issue and store

1. Create an App in Studio or the Portal onboarding flow and attach a Product/Plan subscription.
2. Generate a credential once; copy it through a protected channel and store it in a vault or
   deployment secret.
3. Record the App ID, tenant, plan snapshot, owner, and expiry—not the secret value—in the runbook.
4. Use a placeholder in local examples:

```bash
export WASL_APP_KEY='replace-with-a-locally-generated-key'
curl --fail-with-body \
  -H "x-api-key: ${WASL_APP_KEY:?set a test key}" \
  "http://<tenant-slug>.<fleet-slug>.localhost:8090/<api-path>"
```

The normal Portal App-key header is `x-api-key`. A configured authentication policy may deliberately
change the header name, so follow the API, AI, Event, or MCP guide for that surface. Never commit the
value or echo it in a shell transcript.

## Rotate without an outage

1. Create a replacement credential for the same App and confirm the subscription is active.
2. Deploy the replacement to clients, then verify a governed request and its correlation trace.
3. Revoke the old credential and confirm it returns `401` without disclosing the resource.
4. Record the actor, time, App ID, and revocation decision in the incident or change record.

## Revoke and reauthorize

Revoke a credential when compromise is suspected. Portal subscription requests use `pending`,
`active`, and `rejected`; a revoked MCP subscription can be reauthorized from the Studio App detail
workflow after the owner has rotated the secret, reviewed audit events, and confirmed the plan
snapshot and tool/model allowlist. Freeze/revoke controls on an MCP agent grant are separate from
credential status. MCP catalogs can remain empty after a grant freeze even when the upstream is
healthy; that is an access decision, not a network diagnosis.

## Trace a suspected leak

- Search audit rows for credential creation, rotation, freeze, revoke, and restore actions.
- Use the correlation ID from a client response or structured log to inspect the request timeline.
- Compare tenant, App, plan, fleet, identity subject, and destination metadata.
- Rotate first, then preserve the minimal redacted evidence needed for review.

## Failure modes

| Symptom | Likely cause | Safe action |
| --- | --- | --- |
| `401` after rotation | Client still sends the revoked key or wrong header | Load the replacement from the vault and inspect only metadata. |
| `403` after rotation | Subscription, plan snapshot, or grant is inactive/revoked | Review entitlement state in Studio; do not widen a policy as a workaround. |
| MCP `-32020` | Body metadata and mirrored protocol headers differ | Send the same revision/method/name in body and headers. |
| Key appears in logs | Debug/export sink captured an authorization header | Rotate immediately, restrict the sink, and purge copies according to policy. |

## Next step

Read [audit and incident response](audit-incident), then test the [entitlement resolution
flow](../publish/entitlements) with a disposable tenant.
