---
title: Troubleshooting index
sidebar_position: 11
---

# Troubleshooting index

Start with the status code or runtime signal, then inspect the narrowest boundary that could have
caused it. Keep the tenant, fleet, revision, App, and correlation ID together while investigating.

| Symptom | First check | Follow-up |
| --- | --- | --- |
| `401` | Credential header, issuer, expiry, and tenant context | [Identity providers](../security/identity-providers) and [credentials](../security/credentials) |
| `403` | Product/Plan subscription, App state, grant, and policy scope | [Entitlement resolution](../publish/entitlements) |
| `404` | Host/fleet route, API path, server slug, and deployed revision | [Ports and surfaces](../reference/surfaces) |
| `409` or policy rejection | Revision conflict, freeze, validation, or preflight result | [Policy model](../policies/model) |
| `429` | Rate limit, quota, AI cap, or broker backpressure | [Limits and resilience](../policies/limits-resilience) |
| `5xx` | Trace timeline, target/provider health, retry/circuit state | [Traces](traces) and the gateway guide |
| Empty MCP catalog | Catalog review/drift, grant, plan, identity freeze | [MCP governance](../governance/mcp-governance) |
| Worker retries/DLQ | Listener owner, job state, retry policy, payload contract | [Event-to-Worker tutorial](../tutorials/event-worker) |
| Runtime not ready | `/health/ready`, DB/secret gates, Redis cluster posture | [Fleets and health](fleets) |

## Triage sequence

1. Confirm the preferred liveness/readiness endpoint on the public runtime port. `/control/health`
   is a compatibility alias and control ports remain private.
2. Capture a fresh correlation ID and inspect the trace without copying payloads into a ticket.
3. Compare the deployed revision, tenant/fleet, Product/Plan snapshot, and credential state.
4. Check logs, egress decision, target/provider/broker health, and deployment projection.
5. Change one boundary at a time, repeat the disposable request, and record the result.

## Next step

Use the [documentation map](../reference/documentation-map) to route an incident to the developer,
operator, security, AI governance, or plugin owner.
