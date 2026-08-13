---
title: Verify and troubleshoot
sidebar_position: 5
---

# Verify and troubleshoot

Start with the plane that owns the failing boundary. A healthy Studio process does not prove that a
data plane is serving traffic, and a process listening on a public port does not prove that a route
is deployed or entitled.

## Health checks

| Plane | Liveness | Readiness |
| --- | --- | --- |
| API Gateway | `curl -s http://localhost:8190/health/live` | `curl -s http://localhost:8190/health/ready` |
| Event Gateway | `curl -s http://localhost:8191/health/live` | `curl -s http://localhost:8191/health/ready` |
| AI Gateway | `curl -s http://localhost:8192/health/live` | `curl -s http://localhost:8192/health/ready` |
| Worker | `curl -s http://localhost:8193/health/live` | `curl -s http://localhost:8193/health/ready` |
| MCP Gateway | `curl -s http://localhost:8194/health/live` | `curl -s http://localhost:8194/health/ready` |
| Studio | `curl -s http://localhost:9090/health/live` | `curl -s http://localhost:9090/health/ready` |
| Portal | `curl -s http://localhost:9091/health/live` | `curl -s http://localhost:9091/health/ready` |

Runtime control ports (`8190`–`8194`) are cluster-internal surfaces. Expose them to operators or
probes only, not to consumer traffic. `/control/health` is retained as a compatibility alias for
runtime readiness; use the standardized `/health/live` and `/health/ready` probes for new checks.

## Common failure classes

| Symptom | Check next |
| --- | --- |
| `404` from an API path | The API exists, its revision is deployed to the requested fleet, and the hostname resolves the intended tenant/fleet. |
| `401` or `403` | The credential is present and valid, the App is subscribed, and the Product Plan includes the requested surface. |
| AI model rejected | The requested model is in the subscription's frozen `allowedModels` snapshot and the provider profile is approved. |
| Event endpoint missing | The endpoint is published and deployed to an `event-gateway` fleet; a published definition with no deployment serves nowhere. |
| Worker job not running | The target bundle is deployed to the Worker fleet and the Worker runtime is registered and healthy. |
| MCP discovery is empty | The caller is authenticated and explicitly entitled; deny-by-default returns an empty or rejected surface rather than all tools. |
| MCP `-32020` | A required protocol header disagrees with `params._meta`; the body is the source of truth and the request must be corrected. |

## Trace a request

Use the correlation ID returned by a data plane and inspect it in an authenticated Studio session
under **Telemetry → Trace**. The underlying Studio trace surface is:

```text
GET /api/analytics/trace/{correlationId}
```

The route uses the Studio login/tenant-selection session cookie; do not send a generic bearer token
or a consumer App key. Payloads are truncated to 5 KB in the trace timeline. Enable tracing through
the documented Studio configuration, then treat trace records as tenant-scoped operational data.

## Next step

For production checks, read [Production safety](../operations/production). For vocabulary, keep the
[ports reference](../reference/ports) beside your runbook.
