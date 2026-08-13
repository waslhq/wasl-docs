---
title: Entitlement resolution
sidebar_position: 3
---

# Entitlement resolution

An authenticated identity can still be denied. Wasl resolves tenant, App, subscription, Product,
Plan snapshot, surface selector, grant, and runtime placement before dispatch.

```mermaid
flowchart LR
  Request[Credential or bearer] --> Identity[Verify signature/key/cert]
  Identity --> Tenant[Resolve tenant and fleet]
  Tenant --> App[Resolve App/agent]
  App --> Subscription[Active subscription]
  Subscription --> Product[Product publication]
  Product --> Plan[Plan snapshot selector and caps]
  Plan --> Grant{MCP grant or surface scope?}
  Grant -->|allow| Runtime[Deployed route/endpoint/tool]
  Grant -->|deny| Forbidden[403 or filtered discovery]
  Runtime --> Policy[Policies and runtime health]
  Policy --> Response[Response, trace, usage, audit]
```

## The checks in order

1. **Credential:** key/bearer/certificate is present, valid, active, and bound to the expected
   tenant/App.
2. **Routing:** hostname/path/header resolution selects the tenant and intended fleet. A default
   fleet is only used when explicitly configured.
3. **App/agent:** identity has not been frozen or revoked.
4. **Subscription:** App is active on the Product/Plan.
5. **Publication:** Product includes the API/route/event/MCP entry.
6. **Plan snapshot:** operation/model/tool selector and limits allow the request.
7. **MCP grant:** server/tool scope, catalog approval, and egress decision allow the operation.
8. **Deployment:** selected revision/endpoint/tool exists on the destination fleet.
9. **Policy/runtime:** request policy, provider/target, and dependency health allow dispatch.

## Status guide

| Result | Interpret first |
| --- | --- |
| `401` | Credential missing, malformed, expired, revoked, or provider trust failed |
| `403` | Identity known but subscription, selector, grant, policy, or App binding denied |
| Empty AI model list | Plan catalog or provider model profile is filtered |
| Empty MCP `tools/list` | App/agent grant, Plan tool selector, server deployment, freeze/revoke, or catalog review |
| `404` | Hostname, route/operation, server slug, or fleet deployment mismatch |
| `409` | Lifecycle, optimistic revision, or status transition conflict |
| `429` | Plan/policy rate or quota cap |

## Debugging workflow

1. Confirm the tenant/fleet hostname and runtime port.
2. Capture the correlation ID from the response or trace.
3. Inspect credential/provider and App status without logging secret values.
4. Compare Product/Plan snapshot selectors with the requested path/model/tool.
5. Check deployment history and fleet health.
6. Read the policy/entitlement decision in the trace and audit log.

## Security boundary

Do not “fix” a `403` by making a Product public or using a default tenant. Keep tenant resolution
cryptographically/trusted-boundary based. Grant wildcard access only with an owner-reviewed reason.

## Next step

Read [Products and Plans](products-plans), then the relevant [authentication policies](../policies/authentication)
or [MCP served guide](../tutorials/mcp-served).
