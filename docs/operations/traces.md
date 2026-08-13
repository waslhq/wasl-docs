---
title: Request traces and correlation IDs
sidebar_position: 5
---

# Request traces and correlation IDs

Correlation IDs connect a synchronous gateway request to policy evaluation, Flow execution, target
calls, provider attempts, adapters, and asynchronous Worker work. Propagation is best-effort across
systems that Wasl controls; retain the ID even when an upstream does not return a matching header.

## Trace a request

1. Capture the response `X-Correlation-Id` (or the ID shown in a structured log) from a test request.
2. In an authenticated Studio session, open **Telemetry → Trace** and search for the ID. Studio
   management APIs use the session cookie created by the documented login and tenant-selection flow;
   a generic bearer/operator token is not accepted as a substitute. Keep Studio reachable only from
   the operator network.

3. Check the revision, tenant, fleet, policy order, target/provider destination, and terminal
   status. For a Worker job, follow the child job ID and retry/DLQ event.
4. Save a redacted event timeline; trace payloads are truncated to 5 KB by the trace contract.

## Configure tracing

Use the Studio analytics configuration to set retention, sampling, and enabled event classes for a
tenant. Keep a low-volume diagnostic profile for development and a reviewed profile for production;
do not enable payload capture to compensate for missing ownership metadata.

## Failure modes

- `404` trace: wrong ID, tenant, retention window, or a runtime that did not emit a Wasl event.
- Missing child span: the adapter/provider/broker is outside the propagation boundary or timed out
  before an event was persisted.
- Duplicate events: retries or a replayed Worker job; inspect event type and attempt number rather
  than assuming duplicate business delivery.
- Sensitive payload: stop export, rotate credentials, and apply masking/data-retention policy.

## Security boundary

Tracing is operator evidence, not a consumer API. Protect the control endpoint, log sink, and
exported files. Correlation IDs are identifiers, not secrets, but they can reveal tenant activity.

## Next step

Pair this page with [logs and alerts](logs-alerts), then use the [Event-to-Worker tutorial](../tutorials/event-worker)
to exercise a trace that crosses runtimes.
