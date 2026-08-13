---
title: Publish MCP tools from Wasl
sidebar_position: 4
---

# Publish MCP tools from Wasl

This tutorial exposes an existing Wasl API, Flow, Worker job, or Event publish as a governed MCP
tool. The served path is **Enterprise Preview** and stateless at revision `2026-07-28`.

```mermaid
flowchart LR
  Backing[Deployed API Flow Worker or Event] --> Server[Served MCP server]
  Server --> Catalog[Live grant-filtered catalog]
  Catalog --> Product[Product and Plan selected tools]
  Product --> Agent[App or agent grant]
  Agent --> List[tools/list]
  List --> Call[tools/call]
  Call --> Dispatch[API Worker or Event dispatch]
  Dispatch --> Audit[Correlation trace and audit]
  Agent --> Status{Identity status}
  Status -->|freeze or revoke| Deny[Discovery and calls denied]
  Status -->|restore| List
```

Serving a tool is a projection of a deployed capability. There is no separate MCP deploy operation;
the served catalog changes when the backing capability, grant, Product, or Plan changes.

## Before you begin

- Start Studio, Portal, and the MCP Gateway on port `8094`; keep control port `8194` private.
- Confirm the backing API/Flow/Worker/Event capability is deployed to the intended fleet.
- Create a tenant-scoped Product and Plan or identify one that can publish MCP tools.
- Use a Portal-issued OAuth bearer or configured App credential. Do not use a real token in a
  document or commit it to a shell history.

```bash
MCP_BASE_URL="http://<tenant-slug>.<fleet-slug>.localhost:8094"
MCP_SERVER_SLUG="<served-server-slug>"
MCP_TOKEN="<portal-issued-oauth-access-token>"
test -n "${MCP_TOKEN}" && test "${MCP_TOKEN}" != "<portal-issued-oauth-access-token>" \
  || { echo "Set MCP_TOKEN in the local shell before invoking" >&2; exit 1; }
```

## 1. Prepare the backing capability

Choose one backing surface:

- API or Flow: publish a deployed operation through the API Gateway and confirm its App entitlement.
- Worker: expose a durable job operation when the action may outlive a request. The MCP result
  should identify the job rather than pretending work completed synchronously.
- Event: expose a governed publish operation through the Event Gateway. Keep topic and contract
  checks in the event surface, not in the MCP client.

If the backing capability is undeployed, the live catalog should omit the tool. Verify the original
surface first using the [API](../gateways/api), [Worker](../gateways/worker), or [Event](../gateways/event)
guide.

## 2. Create the served server

In Studio **Design → MCP Servers**:

1. Create a served server with a stable slug and owner description.
2. Bind the deployed Wasl capability and choose the exposed tool name and input schema.
3. Keep the server in the tenant and fleet boundary where the backing deployment exists.
4. Save and inspect the generated catalog. A server publication does not grant every consumer access.

The gateway filters discovery and calls by identity, Product/Plan, grant scope, deployment, and
server status. A missing or malformed grant is deny-all.

## 3. Select tools in a Product Plan

In **Publish → Products**:

1. Add the served MCP server to a Product.
2. In the Plan, select only the tools the consumer needs. Explicit wildcard scope is different from
   an accidental empty scope.
3. Set the Product and Plan to **Active**. A plan snapshot is captured for each subscription, so an
   existing App does not silently receive later selector changes.

Read [publish and consume](../publish) before issuing a credential. MCP visibility is an entitlement
decision, not an endpoint property.

## 4. Grant the App or agent

1. Create or select a Portal App and subscribe it to the MCP Product Plan.
2. For an external agent identity, register the verified bearer subject and its grant in the
   **Agents** panel of the MCP Servers workbench.
3. Grant the server and selected tool names. Least privilege is preferred; deny always wins.
4. Issue a bearer credential or App key through Portal and store it outside the bundle.

The gateway evaluates the identity on every request. A friendly agent label is not an authorization
subject.

## 5. Inspect the live catalog

Revision `2026-07-28` is stateless. There is no `initialize` request, `Mcp-Session-Id`, or connection
affinity. Every request carries `params._meta` and mirrored headers:

```bash
curl -sS -X POST "${MCP_BASE_URL}/mcp/${MCP_SERVER_SLUG}" \
  -H "Authorization: Bearer ${MCP_TOKEN}" \
  -H 'content-type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: tools/list' \
  -d '{
    "jsonrpc": "2.0",
    "id": "list-1",
    "method": "tools/list",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {}
      }
    }
  }'
```

The result is the identity-filtered catalog. An empty `tools` array is a useful denial signal, not
proof that the server has no backing capability.

## 6. Call one tool

Replace only the tool placeholder returned by `tools/list`:

```bash
MCP_TOOL_NAME="<tool-name-from-tools-list>"
curl -sS -X POST "${MCP_BASE_URL}/mcp/${MCP_SERVER_SLUG}" \
  -H "Authorization: Bearer ${MCP_TOKEN}" \
  -H 'content-type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: tools/call' \
  -H "Mcp-Name: ${MCP_TOOL_NAME}" \
  -d "{\"jsonrpc\":\"2.0\",\"id\":\"call-1\",\"method\":\"tools/call\",\"params\":{\"name\":\"${MCP_TOOL_NAME}\",\"arguments\":{},\"_meta\":{\"io.modelcontextprotocol/protocolVersion\":\"2026-07-28\",\"io.modelcontextprotocol/clientCapabilities\":{}}}}"
```

The body is authoritative. A mismatch between `_meta` and `MCP-Protocol-Version`, `Mcp-Method`, or
`Mcp-Name` returns JSON-RPC `-32020` (`HeaderMismatch`) before dispatch.

## 7. Freeze, revoke, restore

In the **Agents** panel of **Design → MCP Servers**, or the consumer App view:

- **Freeze** an agent when access should stop temporarily while retaining its record.
- **Revoke** a credential or grant when compromise or ownership change requires immediate denial.
- **Restore** only after the identity, scope, and approval record are reviewed.

Check both discovery and calls after each transition. The catalog should hide unauthorized tools;
the call path should return a typed denial. Review [audit and incident response](../security/audit-incident)
for evidence handling.

## Verification and failure modes

| Symptom | Likely boundary | Check |
| --- | --- | --- |
| Missing protocol/header error | Stateless wire contract | Ensure all body metadata and mirrored headers use `2026-07-28`. |
| `-32020` | Header/body disagreement | Compare exact method and tool name; avoid proxy rewrites. |
| Empty `tools/list` | Product/Plan/grant/deployment filter | Check subscription, selected tool, backing deployment, and freeze/revoke status. |
| `401` | Bearer or App credential | Validate issuer/audience, expiry, and configured credential mode. |
| `403` | Entitlement or grant denial | Inspect tenant, Product/Plan snapshot, and grant scope. |
| Tool returns a job ID | Worker-backed operation | Poll the Worker job according to its contract; do not retry blindly. |
| `GET`/`DELETE` returns `405` | Old session-era client | Upgrade the client to the stateless served revision. |

## Security boundary

The MCP Gateway does not forward the agent token as an upstream provider credential. API/Flow,
Worker, and Event dispatch uses the governed audience and policy chain for that surface. Keep control
ports private, review tool schemas, and do not expose high-risk operations through broad wildcard
grants.

## Next step

For upstream MCP servers, follow [external MCP governance](mcp-external). For protocol details and
copy-safe probes, keep the [MCP Gateway guide](../gateways/mcp) nearby.
