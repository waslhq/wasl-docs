---
title: Govern an external MCP server
sidebar_position: 5
---

# Govern an external MCP server

External MCP egress is a separate decision path from served Wasl tools. Wasl first quarantines and
reviews an upstream catalog, then applies identity, Product/Plan, grant, DNS/private-network, and
drift controls before an agent can call it.

```mermaid
flowchart LR
  Register[External server registration] --> Quarantine[Quarantine and catalog discovery]
  Quarantine --> Review{Operator approves catalog and SSRF posture?}
  Review -->|no| Blocked[No consumer exposure]
  Review -->|yes| Snapshot[Approved catalog snapshot]
  Snapshot --> Product[Product and Plan tool selection]
  Product --> Grant[Agent grant and allowlist]
  Grant --> Request[Bearer-authenticated request]
  Request --> Decision{Identity + entitlement + grant + catalog decision}
  Decision -->|deny| Blocked
  Decision -->|allow| Egress[DNS/private-network egress guard]
  Egress -->|approved destination| Upstream[External MCP server]
  Upstream --> Evidence[Drift, trace, audit]
  Evidence --> Drift{Catalog changed?}
  Drift -->|yes| Quarantine
  Drift -->|no| Request
```

The external path is not a side door. An upstream tool that bypasses catalog review, grant scope, or
SSRF checks must not be treated as governed.

## Before you begin

- MCP Gateway is enabled with database-backed governance and bearer enforcement.
- The operator can manage external server entries and egress allowlists in Studio.
- DNS, private-network, and TLS policy owners have approved the destination class.
- You have a placeholder Portal/App credential for the eventual consumer.

## 1. Register the upstream

In Studio **Design → MCP Servers**, use the **External server inventory**:

1. Register the upstream URL and a stable entry name.
2. Reference upstream authentication through a secret/provider record. Do not store an upstream
   bearer in a bundle, catalog example, or public page.
3. Set the egress policy for DNS resolution, private/loopback address rejection, and TLS validation.
4. Leave the entry in its initial `pending` approval state while discovery and review are
   incomplete. The **Register & inspect** action must not be treated as approval.

The governed egress proxy remains dual-era because the upstream controls its protocol revision. This
does not change the served Wasl endpoint, which is stateless revision `2026-07-28`.

## 2. Quarantine and discover the catalog

Run the catalog discovery from the operator workflow. Treat the result as untrusted input:

- record the upstream protocol revision and server identity;
- inspect tool names, descriptions, schemas, and declared side effects;
- reject unexpected host redirects, private-network answers, oversized schemas, and unsupported
  transports;
- compare the result with the last approved snapshot.

Do not expose a quarantined catalog to consumers. A successful HTTP fetch only proves transport
reachability; it is not approval.

## 3. Review and approve

An operator should record:

1. Why the upstream is needed and which tenant/fleet may reach it.
2. Which tool names and argument schemas are approved.
3. Which DNS names, ports, certificates, and private-network exceptions are allowed.
4. Who reviewed the catalog and when.
5. Which drift action applies when the upstream changes.

Approve the catalog snapshot and egress posture together. The external path must remain blocked if
either review is missing.

## 4. Publish selected tools through Product and Plan

1. Add the approved external entry to a Product.
2. Select tools explicitly in the Plan. Use a narrow allowlist for side-effecting operations.
3. Set the Product and Plan to **Active**, then subscribe a Portal App. The subscription captures
   the plan selectors used for entitlement checks.
4. Create an agent grant that names the external entry and allowed tools.

Product/Plan publication controls consumer access; it does not replace the upstream catalog approval.
Read [entitlement resolution](../publish/entitlements) for the App/subscription boundary.

## 5. Call through the authorized decision path

The consumer calls the governed egress route with its bearer/App credential. The gateway checks
identity and tenant, Product/Plan, grant, approved catalog, then egress policy before dispatching.
The route is dual-era: a modern stateless upstream receives each request as-is, while a session-era
upstream requires an explicit downstream `initialize` followed by a returned `Mcp-Session-Id` on
subsequent calls. WASL maps that downstream identifier to the upstream identifier and keeps the
upstream value hidden.

### Modern stateless upstream

For an upstream that accepts revision `2026-07-28`, do not send `initialize` or
`Mcp-Session-Id`. Every request carries `params._meta` and the matching routing headers. The
[served MCP tutorial](mcp-served) has complete `tools/list` and `tools/call` examples; use the same
body/header contract with the approved egress URL and the upstream's catalog-approved tool name.

### Session-era upstream

Use the upstream revision returned by the approved compatibility record (the example uses
`2025-11-25`). First send a valid initialize request. It must contain JSON-RPC 2.0, a request ID,
`params.protocolVersion`, an object `params.capabilities`, and `params.clientInfo.name`/`version`.
Do not send a session header on this first request:

```bash
MCP_EGRESS_BASE_URL="http://<tenant-slug>.<fleet-slug>.localhost:8094"
MCP_ENTRY_ID="<approved-external-entry-id>"
MCP_TOKEN="<portal-issued-oauth-access-token>"
MCP_UPSTREAM_VERSION="2025-11-25"

curl -i -sS -X POST "${MCP_EGRESS_BASE_URL}/mcp/egress/${MCP_ENTRY_ID}" \
  -H "Authorization: Bearer ${MCP_TOKEN}" \
  -H "MCP-Protocol-Version: ${MCP_UPSTREAM_VERSION}" \
  -H 'content-type: application/json' \
  -d '{
    "jsonrpc": "2.0",
    "id": "initialize-1",
    "method": "initialize",
    "params": {
      "protocolVersion": "2025-11-25",
      "capabilities": {},
      "clientInfo": {"name": "wasl-docs-example", "version": "0.1.0"}
    }
  }'
```

Read the `Mcp-Session-Id` response header and set a local placeholder to the **downstream** value
returned by Wasl (not the upstream's hidden value):

```bash
MCP_SESSION_ID="<mcp-session-id-from-initialize-response>"
```

For revisions from `2025-06-18` onward, include the negotiated protocol header on every subsequent
request and send the downstream session ID. WASL maps it to the upstream session and returns the
same downstream ID:

```bash
curl -sS -X POST "${MCP_EGRESS_BASE_URL}/mcp/egress/${MCP_ENTRY_ID}" \
  -H "Authorization: Bearer ${MCP_TOKEN}" \
  -H "MCP-Protocol-Version: ${MCP_UPSTREAM_VERSION}" \
  -H "Mcp-Session-Id: ${MCP_SESSION_ID}" \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":"tools-list-1","method":"tools/list","params":{}}'

curl -sS -X POST "${MCP_EGRESS_BASE_URL}/mcp/egress/${MCP_ENTRY_ID}" \
  -H "Authorization: Bearer ${MCP_TOKEN}" \
  -H "MCP-Protocol-Version: ${MCP_UPSTREAM_VERSION}" \
  -H "Mcp-Session-Id: ${MCP_SESSION_ID}" \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":"external-call-1","method":"tools/call","params":{"name":"<approved-tool-name>","arguments":{}}}'
```

Older session-era revisions may not require the protocol header after initialize, but sending the
exact negotiated value is safest. A missing, expired, or identity-mismatched session ID returns a
session error; it is not a reason to retry without the header. The served Wasl endpoint remains
stateless revision `2026-07-28` and never mints sessions.

## 6. Handle drift, freeze, and revoke

- **Drift:** quarantine the changed catalog and require a new review before exposing new or changed
  tools. Existing calls should follow the configured drift policy; verify it rather than assuming
  fail-open or fail-closed.
- **Freeze:** pause an agent grant when investigation is active. Discovery and calls should stop while
  the record remains available for audit.
- **Revoke:** invalidate the credential or grant for immediate incident response.
- **Restore:** re-approve the current catalog snapshot, validate egress controls, then restore only
  the intended agent scope.

Capture correlation IDs and audit rows for the review, status transition, and call. The upstream
response is evidence about that call, not a Wasl availability guarantee.

## Troubleshooting

| Symptom | Likely cause | Action |
| --- | --- | --- |
| Entry remains quarantined | Catalog or SSRF review incomplete | Finish operator review and verify DNS/TLS policy. |
| `403` before upstream call | Product/Plan or grant scope | Confirm the external entry and tool are in the active snapshot and grant. |
| Private/loopback destination rejected | Egress guard working | Use an approved public/edge destination or an explicitly reviewed private exception. |
| Tool disappeared after refresh | Upstream drift or revoked snapshot | Compare catalog snapshots and re-approve the changed tool. |
| `401` | Expired/frozen/revoked identity | Issue a new approved credential; do not bypass bearer enforcement. |
| Upstream protocol error | Egress compatibility mismatch | Check the dual-era egress compatibility boundary and upstream logs. |

## Security boundary

Never treat an upstream URL, catalog description, or tool schema as trusted authorization input.
SSRF controls reduce network reachability risk but do not review side effects. Least-privilege tool
selection, operator approval, and audit review remain required.

## Next step

Read [MCP governance](../governance/mcp-governance) and [egress controls](../security/egress), then
review [audit and incident response](../security/audit-incident) before enabling a production path.
