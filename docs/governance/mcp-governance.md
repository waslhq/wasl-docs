---
title: MCP governance
sidebar_position: 2
---

# MCP governance

MCP governance answers two questions separately: which tools can Wasl serve to an agent, and which
external MCP servers may Wasl call on an agent's behalf. Both paths are deny-by-default and auditable.
The served MCP Gateway remains an Enterprise Preview surface.

```mermaid
flowchart LR
  Agent[Agent App and credential] --> Gateway[MCP Gateway]
  Gateway --> Identity[Identity tenant and entitlement]
  Identity --> Decision{Product Plan and grant allow?}
  Decision -->|no| Deny[Typed denial and audit row]
  Decision -->|yes| Catalog[Grant-filtered catalog]
  Catalog --> Served[Served capability]
  Catalog --> Review[External catalog review drift and SSRF approval]
  Served --> Dispatch[Dispatch by binding]
  Dispatch --> API[API or Flow through API Gateway]
  Dispatch --> Worker[Async Worker job]
  Dispatch --> Event[Event Gateway publish]
  Review --> ExternalDispatch[Approved external dispatch]
  ExternalDispatch --> External[External server egress]
  Dispatch --> Evidence[Usage correlation trace and audit]
  External --> Evidence
```

External dispatch is not a side door: it reaches the gateway only after identity, Product/Plan and
grant checks, then an approved catalog snapshot, drift decision, and SSRF egress check. A catalog
change returns to review before new external tools can be exposed.

## Served and external servers

**Served servers** are named groupings at `/mcp/<server-slug>`. They project selected deployed APIs,
flows, async jobs, or event publishes. A tool appears when its backing capability is deployed and
exposed; undeploying the capability removes the live projection. There is no separate MCP deploy.

**External servers** are registered through Studio's MCP Gateway area. Wasl fetches the upstream
catalog into quarantine, applies DNS and private-network egress controls, and requires an operator to
review and approve the catalog before consumer access. Drift detection identifies upstream tool
changes; approval is not a one-time promise that a future catalog is safe.

## Agents and grants

An authenticated Portal App is the normal MCP agent identity. A direct identity can be used for
clients outside the Product and App lifecycle, but it must match the verified bearer subject in
authenticated mode. The agent grant is resolved on every call and can be frozen or revoked.

Per-server scope is explicit:

- allow all tools (persisted as an explicit wildcard scope),
- allow only selected tools (recommended for least privilege), or
- allow all except a denylist.

Deny always wins. A missing or malformed scope is deny-all. Discovery is filtered as well as calls;
an agent should not learn about tools it cannot invoke.

## Products and consumer access

The standard access chain is **App → Product → Plan → MCP server/tool scope**. Operators publish the
server and select tools in a Product Plan. A consumer creates or receives an App credential and
subscribes to the plan. Revoking the subscription removes access immediately; freezing an agent
blocks discovery and calls while the operational record remains auditable.

Subscription approval controls whether an App may subscribe. It is not synchronous per-call human
approval. For high-risk operations, bind the tool to Worker so the call returns a job identifier and
can receive out-of-band review while scope, caps, and audit still apply.

## Protocol integrity

Served requests are stateless at revision `2026-07-28`. The body declares protocol version and
capabilities in `params._meta`; routing headers mirror the method and name. A disagreement returns
`-32020` rather than letting an intermediary and the gateway authorize different operations. The
governed egress path remains dual-era because its upstream server controls its protocol revision.

## Next step

Use the [MCP Gateway guide](../gateways/mcp) for connection details and [security operations](../operations/security)
for bearer enforcement, allowlists, catalog review, freeze, and revoke checks.
