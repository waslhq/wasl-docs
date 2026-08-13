---
title: Egress and SSRF controls
sidebar_position: 8
---

# Egress and SSRF controls

Outbound calls are a separate security boundary from inbound authentication. The AI Gateway and
MCP egress proxy reject loopback/private destinations unless an operator explicitly allows them;
the AI and MCP allowlists are separate so a model-provider exception cannot silently permit an
external tool call.

## Register a destination

1. Define the target/provider/upstream URL with a stable host and HTTPS scheme.
2. Add a tenant/fleet-scoped egress resource or allowlist entry; record why the destination is
   needed and who owns it.
3. For an external MCP server, quarantine discovery until catalog review and SSRF approval pass.
4. Deploy the binding and test a benign request through the governed route.

Example environment placeholders:

```bash
export WASL_AI_EGRESS_ALLOWLIST='https://api.example.invalid'
export WASL_MCP_EGRESS_ALLOWLIST='https://mcp.example.invalid'
```

Use the neutral `WASL_EGRESS_*` aliases only when intentionally coupling the two boundaries. Keep
`WASL_AI_ALLOW_INSECURE_EGRESS` and private-egress flags disabled outside a disposable development
profile.

## Runtime behavior

The runtime validates the resolved destination after policy and entitlement checks and before DNS,
connection, or tool dispatch. Redirects and IP literals must remain within the approved policy. A
catalog drift or revoked approval can freeze an external MCP entry while other served tools continue
to work.

## Verify and troubleshoot

- Approved public host succeeds; an unapproved host fails closed with a typed policy/egress error.
- Loopback, link-local, and private-network probes are rejected unless the explicit operator
  exception and route policy allow them.
- DNS changes or redirects require a fresh review; do not work around a rejection by adding a broad
  private CIDR.
- If external MCP discovery is empty, inspect quarantine, catalog review, SSRF approval, drift, and
  agent grant state before the network.

## Security boundary

An allowlist is not a destination trust guarantee. Validate the upstream certificate, authentication,
response size, timeout, and data classification as well. Do not publish a live URL or credential in
documentation or a support ticket.

## Next step

Follow [the external MCP tutorial](../tutorials/mcp-external) and then review [incident response](audit-incident)
for freezing and restoring a destination or identity.
