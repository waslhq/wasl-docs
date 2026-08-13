---
title: Products, Plans, Apps, and subscriptions
sidebar_position: 2
---

# Products, Plans, Apps, and subscriptions

Publication is a contract between an operator and a consumer. A Product groups one or more
surfaces; a Plan selects the allowed operations/models/tools and sets rate, quota, or cost caps; an
App is the consumer identity that subscribes and receives a credential.

## Object model

| Object | Operator meaning | Consumer meaning |
| --- | --- | --- |
| Product | Published collection of routes, APIs, events, or MCP entries | A catalog item to subscribe to |
| Plan | Versioned selectors, limits, and approval rules | The exact capabilities and caps granted |
| Plan snapshot | Plan limits and selectors captured on subscription | Stable entitlement input for the subscription; a later plan edit does not silently rewrite it |
| App | Tenant-scoped consumer identity | Credential owner and usage boundary |
| Subscription | App-to-Product/Plan link and approval state | Access status (`pending`, `active`, `rejected`, or `revoked` for flows that support reauthorization) |
| Credential | Key, OAuth client, or certificate binding | Secret used at runtime; shown/issued under lifecycle rules |

## Studio publication workflow

1. Open **Publish → Products** and choose **Create Product**. Select REST, AI Gateway, Event Gateway,
   or MCP Gateway, then set the name, visibility, fleet scope, and description.
2. Add API operations, AI routes/model profiles, Event endpoints, or MCP server/tool selectors.
3. Create or edit the product's **Default Plan** with request/token quota, rate limit, cost cap,
   allowed models, tool selectors, and subscription approval requirements. Plans have `active`,
   `draft`, or `disabled` status.
4. Set Product Status to **Active** only after reviewing the selected publications and plan. The
   portal catalog uses the product's visibility and status; there is no separate “publish snapshot”
   button in Studio.
5. Create or select an App under **Publish → Apps**, then assign the product and an active plan.
   Studio-created subscriptions are active; Portal requests can remain pending until an operator
   approves or rejects them in Product Requests.
6. Issue the credential mode that the target policy accepts (`x-api-key` for the normal API-key
   path, or an OAuth client when the policy is configured for it).
7. Verify with the surface's tenant/fleet hostname and inspect audit/usage evidence.

Changing a product or plan does not silently rewrite an existing subscription's captured
`plan_snapshot`. For a new entitlement, update the active plan, then reassign/re-authorize the
subscription as appropriate and verify the resulting snapshot. Keep a draft or disabled status
while reviewing a change.

## Approval and lifecycle

Subscription approval controls whether an App may subscribe. It is not synchronous human approval of
every request. Portal requests move from `pending` to `approved`/`active` or `rejected`; an active
subscription can later be `revoked` by lifecycle operations. Studio exposes reauthorization for a
revoked MCP subscription; it is not a general “restore” or “freeze” control for every product type.
Revoke credentials separately when a secret is compromised, then investigate the audit record.

## Surface selectors

- **API:** bundle, API operation, method/path, and optionally fleet/environment placement.
- **AI:** route revision, model profile, token/rate/quota/cost cap, and provider qualification.
- **Event:** endpoint, produce/consume operation, subscription, and contract.
- **MCP served:** server slug and explicit tool names/wildcard scope.
- **MCP external:** approved entry ID, catalog snapshot, and tool allowlist.

Keep selectors narrow. A Product can publish a route while the Plan hides an individual model or
tool.

## Credential lifecycle

Credentials are secret values, not identifiers. Store them outside docs and source bundles. Rotate
by issuing a replacement, updating the consumer, verifying a request, then revoking the old value.
For compromised credentials, revoke first and investigate with the correlation/audit path.

## Failure modes

| Symptom | Likely cause | Action |
| --- | --- | --- |
| App authenticates but gets `403` | Subscription inactive or Plan selector excludes operation | Check active snapshot and subscription status. |
| Model/tool not visible | Plan selector filters catalog | Compare route/server catalog with Plan snapshot. |
| Credential issuance unavailable | Approval rule or App status | Resolve operator approval and App lifecycle before retrying. |
| Old limits still apply | Consumer remains on prior snapshot | Publish/re-approve a new snapshot intentionally. |
| Revoked credential still works | Request reached another tenant/fleet or cache delay | Check host, runtime state, and revocation evidence; do not assume cache semantics. |

## Next step

Use [entitlement resolution](entitlements) to debug the authorization chain, then [Portal](portal)
for consumer-facing onboarding.
