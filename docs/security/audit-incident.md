---
title: Audit logs and incident response
sidebar_position: 9
---

# Audit logs and incident response

Privileged control-plane actions write tenant-scoped audit rows. Data-plane requests and Worker
jobs carry correlation IDs that connect policy, target, provider, adapter, and retry events. These
surfaces are evidence for an investigation; they are not a claim that every upstream system is
observable or that Wasl retains data forever.

## Rotate, revoke, trace

1. **Contain:** freeze or revoke the affected App, subscription, agent grant, provider, target, or
   external MCP entry. Keep the action scoped to the tenant and fleet.
2. **Rotate:** issue a replacement credential or secret, update the vault reference, and deploy the
   binding. Never paste the replacement into a ticket.
3. **Trace:** collect the client correlation ID, tenant, App, plan snapshot, fleet, policy decision,
   destination, and timestamps from the authenticated Studio trace view and structured logs.
4. **Review:** compare audit rows for creation, grant, deploy, freeze, revoke, restore, and plugin
   changes. Redact tokens, prompts, payloads, and certificate material before sharing.
5. **Restore:** re-enable only after the owner confirms the new credential, plan/grant, egress
   approval, and monitoring checks.

## Control-plane evidence

Tenant admins can use the Studio Security audit view or the tenant-scoped `GET /api/audit-logs`
surface. Secret audit rows record the action and identity, never the secret value. Restrict export
permissions and set retention to the tenant's legal and operational need.

## Data-plane evidence

Use the correlation ID returned by a gateway response or log line, then open **Telemetry → Trace**
in an authenticated Studio session and search for it. Studio management APIs use the session cookie
created by the documented login and tenant-selection flow; a generic bearer/operator token is not a
substitute. The control port should be reachable only from an operator network. Payloads are
truncated in the trace contract; configure masking/redaction policies before exporting evidence.

## Failure modes

- No audit row: verify tenant selection and admin scope, then inspect the control-plane database and
  audit writer health without disabling authorization.
- No trace: verify the correlation ID and tracing configuration; an upstream call may not emit a
  Wasl event.
- Evidence contains sensitive data: stop the export, rotate exposed credentials, and apply masking
  or retention changes before reopening the case.

## Next step

Use [analytics and observability](../operations/analytics) for dashboards and sinks, and the
[credential lifecycle](credentials) page for a repeatable containment checklist.
