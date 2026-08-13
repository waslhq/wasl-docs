---
title: MCP Gateway
sidebar_position: 6
---

# MCP Gateway

The MCP Gateway is the governed Model Context Protocol surface on port `8094` with control APIs on
`8194`. It is an **Enterprise Preview** runtime with a deliberately constrained topology; verify
the current compatibility boundary before adopting it.

## Served tools and external egress

- **Serve:** project selected, deployed Wasl APIs, flows, async jobs, and event publishes as MCP
  tools at `POST /mcp/<server-slug>`.
- **Egress:** proxy only approved external MCP servers through `/mcp/egress/<entry-id>`, with a
  separate egress allowlist, catalog review, drift detection, and audit trail.

Served tools are live projections. There is no separate MCP deploy: expose a deployed API on a
server and the tool appears; undeploy the API and it disappears.

## Stateless served protocol

Revision `2026-07-28` uses stateless Streamable HTTP. Served requests do not run an `initialize`
handshake and do not carry `Mcp-Session-Id`. Every request declares its protocol version and client
capabilities in `params._meta` and mirrors routing metadata in `MCP-Protocol-Version`, `Mcp-Method`,
and (for named operations) `Mcp-Name` headers. The body is authoritative; a disagreement returns
JSON-RPC `-32020` (`HeaderMismatch`). `GET` and `DELETE` answer `405` on this served path.

## Authentication and access

Production should use a verified OAuth bearer and require a credential. Portal API keys are also
supported where configured. `X-Agent-Id` is a development-only fallback when authentication is not
active. A caller resolves to an App/agent, then to active MCP Product subscriptions and an explicit
Plan scope. Missing scope is deny-all; publishing a server does not grant every tool.

## Copy-paste stateless probes

Use a Portal-issued OAuth access token for a governed request. Replace only the angle-bracket
placeholders; do not paste a live token into source control. Each request carries its own metadata,
so there is no `initialize` call, session id, or connection affinity.

List the tools visible to the bearer identity:

```bash
MCP_BASE_URL="http://<tenant-slug>.<fleet-slug>.localhost:8094"
MCP_SERVER_SLUG="<server-slug>"
MCP_TOKEN="<portal-issued-oauth-access-token>"

curl -sS -X POST "${MCP_BASE_URL}/mcp/${MCP_SERVER_SLUG}" \
  -H "Authorization: Bearer ${MCP_TOKEN}" \
  -H 'Content-Type: application/json' \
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

Call one of the returned tools (replace `<tool-name>` with an allowed tool name):

```bash
curl -sS -X POST "${MCP_BASE_URL}/mcp/${MCP_SERVER_SLUG}" \
  -H "Authorization: Bearer ${MCP_TOKEN}" \
  -H 'Content-Type: application/json' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: tools/call' \
  -H 'Mcp-Name: <tool-name>' \
  -d '{
    "jsonrpc": "2.0",
    "id": "call-1",
    "method": "tools/call",
    "params": {
      "name": "<tool-name>",
      "arguments": {},
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {}
      }
    }
  }'
```

`MCP-Protocol-Version` must equal the `_meta` value, and `Mcp-Method`/`Mcp-Name` must mirror the
JSON-RPC method and tool name. The body is authoritative. Keep the control port `8194` private; the
consumer route is the tenant/fleet hostname on `8094`.

## Troubleshoot MCP requests

- **Missing protocol version or capabilities:** every request needs
  `io.modelcontextprotocol/protocolVersion` and an object-valued
  `io.modelcontextprotocol/clientCapabilities` in `params._meta`, plus the mirrored protocol and
  method headers. A missing body field is invalid parameters; a missing mirrored header is a
  header-mismatch response.
- **`-32020` (`HeaderMismatch`):** compare the exact body values with `MCP-Protocol-Version`,
  `Mcp-Method`, and (for `tools/call`) `Mcp-Name`. Do not let a proxy rewrite only one side.
- **Empty filtered catalog:** discovery is deny-by-default. Check that the App/agent has an active
  Product subscription, the Plan grants this server/tool, the backing capability is deployed, and
  the identity is neither frozen nor revoked.
- **Frozen or revoked identity:** the gateway keeps the record for audit but returns an empty
  catalog or typed denial. Restore the grant or issue a new approved credential through the normal
  operator workflow; do not use `X-Agent-Id` to bypass bearer authentication.
- **External catalog approval or drift:** an external server stays quarantined until its catalog,
  DNS/private-network egress checks, and drift review are approved. A changed upstream catalog
  requires review again before new tools can be exposed.
- **`initialize`, `Mcp-Session-Id`, `GET`, or `DELETE`:** these belong to older session-era clients.
  Served revision `2026-07-28` is POST-only and stateless; update the client instead of retrying a
  handshake.

## Cross-plane dispatch

- API or Flow tools delegate through the API Gateway and its policy chain.
- Worker tools enqueue durable jobs and return a job identifier.
- Event tools publish through the Event Gateway.

The agent's token is not forwarded upstream; delegated calls use an audience-bound credential.

## Next step

Read [MCP governance](../governance/mcp-governance) before enabling the Preview surface, then use
[Verify and troubleshoot](../getting-started/verify) to interpret protocol and entitlement errors.
