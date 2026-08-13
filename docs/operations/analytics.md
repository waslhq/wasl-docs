---
title: Analytics and observability
sidebar_position: 4
---

# Analytics and observability

Wasl exposes operational evidence at three levels: request traces, aggregate analytics, and
structured log exports. Use all three for an investigation. A dashboard can show what Wasl saw; it
does not prove that a provider, broker, or downstream system completed work.

## What to observe

| Signal | Useful questions | Boundary |
| --- | --- | --- |
| Request metrics | Which tenant, fleet, route, status, or latency bucket changed? | Aggregates can hide a single failing request. |
| Correlation trace | Which policy, Flow, target, provider, adapter, Worker job, or MCP tool ran? | Only Wasl-emitted events are present; payloads are truncated. |
| Structured logs | What startup, retry, egress, or connector error explains the decision? | Protect sinks and dead-letter files like application data. |
| Audit log | Who changed a deployment, grant, secret reference, or plugin? | Tenant/admin scope applies; secret values are omitted. |

```mermaid
flowchart LR
  request[Gateway request or Worker job] --> event[Correlation events]
  event --> trace[Trace timeline]
  event --> metrics[Metrics and dashboards]
  event --> logs[Structured log sinks]
  control[Studio audit action] --> audit[Audit log]
  trace --> review[Operator review]
  metrics --> review
  logs --> review
  audit --> review
```

The paths converge in an operator review, but they are not interchangeable: a metric is an
aggregate, a trace is a Wasl event timeline, a log is a runtime record, and an audit row records a
privileged control-plane action.

## Studio workflow

1. Select a tenant and fleet in **Analytics** and choose a bounded time window.
2. Start with the dashboard, then pivot to a correlation ID from a request or Worker job.
3. Compare the trace timeline with policy decisions, deployment revision, and structured logs.
4. Export only redacted evidence needed for the incident or capacity review.

The control-plane read surfaces include `/api/analytics/dashboard` and
`/api/analytics/advanced?period=1h`; operators can configure tracing through
`/api/analytics/config/tracing` and read a trace at `/api/analytics/trace/{correlationId}`. These
routes require the authenticated Studio session established by login and tenant selection; a
generic bearer token or data-plane App key is not a substitute. The Studio UI is the recommended
operator path.

## Gateway-specific signals

- API: request count, status, latency, policy decisions, Flow/target spans.
- AI: model/provider, tokens and cost metadata when rate cards are configured, guardrail/evaluation
  outcomes, buffered versus streaming completion, and fallback attempts.
- Event: produce/consume offsets, lag, batch/SSE/long-poll outcomes, and broker errors.
- Worker: job state, retry count, listener ownership, execution time, and DLQ entries.
- MCP: server/tool discovery, grant filtering, catalog revision, call outcome, and external-egress
  approval state.

## Verify and failure modes

Generate one known request with a disposable App credential and record its correlation ID. If the
dashboard is empty, confirm the time zone/window, tenant, fleet, deployed revision, and tracing
configuration. If logs and traces disagree, use the event timestamp and runtime identity to
separate a stale replica from a missing upstream event; do not infer success from a `202` alone.

## Next step

Read [traces](traces) for a concrete investigation, then configure [logs and alerts](logs-alerts)
before adding an SLO or cost report.
