---
title: Connect an Event endpoint to a Worker
sidebar_position: 6
---

# Connect an Event endpoint to a Worker

This journey turns a broker topic into a governed HTTP event endpoint and a durable Worker
listener. It covers source discovery, contracts, subscriptions, listener placement, retries, DLQ,
and correlation evidence.

```mermaid
flowchart LR
  Broker[Kafka-compatible broker] --> Source[Event source and contract]
  Source --> Endpoint[Published Event endpoint]
  Endpoint --> Subscription[App subscription]
  Subscription --> Produce[HTTP produce or consume]
  Endpoint --> Listener[Worker listener on deployed revision]
  Listener --> Job[Durable worker job]
  Job --> Retry{Retryable failure?}
  Retry -->|yes| Backoff[Retry policy and backoff]
  Backoff --> Job
  Retry -->|no or exhausted| DLQ[Dead-letter queue]
  Job --> Trace[Correlation trace and metrics]
  DLQ --> Replay[Operator replay decision]
  Replay --> Job
```

The Event Gateway owns broker-facing HTTP and subscription semantics. The Worker owns listener
execution and durable job state. Exactly one Worker process should own a listener group for a given
deployment.

## Before you begin

- Start Studio, Event Gateway, and Worker with a database-backed tenant.
- Register a Kafka-compatible broker or cluster and decide which fleet can reach it.
- Create a worker fleet with a healthy Worker runtime.
- Decide the event schema and retry/DLQ policy before enabling the listener.

```bash
EVENT_BASE_URL="http://<tenant-slug>.<fleet-slug>.localhost:8091"
EVENT_KEY="<portal-issued-event-app-key>"
test -n "${EVENT_KEY}" && test "${EVENT_KEY}" != "<portal-issued-event-app-key>" \
  || { echo "Set EVENT_KEY in the local shell before invoking" >&2; exit 1; }
```

## 1. Register the broker and discover a source

In Studio **Events → Clusters**:

1. Register the broker endpoints and secret references for the selected fleet.
2. Run the connection/health check. A successful TCP check is not proof that a consumer group can
   read or that a producer can write.
3. Discover topics and select the topic that will back the event source.
4. Create an event source with a stable alias and retention/partition notes appropriate to the
   broker. Keep operator-only broker credentials out of the event contract.

## 2. Define a contract and endpoint

In **Events → Contracts**:

1. Define the message envelope and payload schema.
2. Decide whether invalid messages are rejected, redacted, or routed for operator handling.
3. Create an endpoint linked to the source and contract.
4. Add produce/consume policy controls, then publish the endpoint.

Publishing is not placement. Deploy the endpoint to an `event-gateway` fleet before expecting a
tenant/fleet hostname to serve it.

## 3. Create an App subscription and verify produce

Publish the event surface through a Product and Plan, then subscribe an App. Use a placeholder key:

```bash
curl -sS -X POST "${EVENT_BASE_URL}/events/<endpoint-id>/records" \
  -H "x-api-key: ${EVENT_KEY}" \
  -H 'content-type: application/json' \
  -d '{"key":"order-example","value":{"status":"created"}}'
```

For SSE consume, use the subscription ID issued by the Event workflow:

```bash
curl -N "${EVENT_BASE_URL}/events/<endpoint-id>/stream?subscriptionId=<subscription-id>" \
  -H "x-api-key: ${EVENT_KEY}"
```

Verify the contract response, broker offset, and `x-correlation-id` before adding a Worker listener.

## 4. Create a Worker listener

In **Design → Plugins**, confirm the Kafka connector is installed, then return to the **Events**
workbench for the listener workflow:

1. Create a consumer connection and choose the broker, topic, and group ID.
2. Add a listener pointing to a Worker bundle and Flow.
3. Select inline or async processing. Async processing enqueues a durable `worker_jobs` record.
4. Set retryable error classes, maximum attempts, backoff, and DLQ behavior.
5. Save the listener into a new bundle revision.

Listeners are deployment-gated. A listener in an undeployed revision should remain staged; it should
not consume production events from a working directory.

## 5. Deploy and activate

1. Run revision preflight for the Worker fleet.
2. Deploy the listener revision to exactly one intended Worker owner or a correctly coordinated
   listener group.
3. Verify Worker runtime health and listener status.
4. Produce a test event with a unique key and capture its correlation ID.

The Worker runtime resolves the deployed revision and adapter configuration for the fleet. Keep
broker credentials in the adapter/fleet configuration layer, not in the Flow source.

## 6. Process, retry, and dead-letter

Use a Flow that acknowledges only after its business side effect succeeds. Return or throw an error
that the Worker retry classifier can categorize:

```javascript
const event = input || request.body || {};

if (!event.orderId) {
  throw new Error('non-retryable: missing orderId');
}

// Perform an idempotent side effect here.
response.json({accepted: true, orderId: event.orderId});
```

The exact classifier is runtime configuration; document which failures are retryable. After the
attempt limit, inspect the DLQ record, payload redaction, attempt history, and correlation ID before
replaying. Replay is an operator decision and can duplicate side effects unless the Flow is
idempotent.

## 7. Trace the end-to-end path

Use the correlation ID across Event Gateway, Worker job, adapter call, and DLQ record. In an
authenticated Studio session, open **Telemetry → Trace** and **Worker → Jobs/DLQ**. Expect payload
truncation/redaction where configured. Studio management routes use the login/tenant-selection
session cookie; this tutorial intentionally does not present an unauthenticated trace curl.

## Failure modes

| Symptom | Boundary | Action |
| --- | --- | --- |
| Event `404` | Endpoint not published/deployed | Check endpoint publication and Event fleet deployment. |
| Event `401`/`403` | App key/subscription/Plan | Verify App status and Event Product/Plan scope. |
| Listener says not deployed | Revision not on Worker fleet | Deploy the exact revision; do not edit a running revision. |
| Duplicate processing | Consumer ownership or non-idempotent Flow | Ensure one listener owner and add an idempotency key. |
| Retries never happen | Error classified non-retryable | Compare thrown/error response with Worker retry classifier. |
| DLQ grows | Exhausted retries or poison messages | Inspect schema, contract, upstream data, and replay safety. |
| Trace stops at Event | Correlation not propagated or retention expired | Check runtime logging/tracing settings and retention window. |

## Security boundary

Broker credentials, App credentials, and Worker control tokens are separate. Keep control ports
`8191` and `8193` private. Use contract validation and payload limits before Flow execution, and
redact sensitive fields before logs/DLQ when required.

## Next step

Read [Worker operations](../gateways/worker), [logs and alerts](../operations/logs-alerts), and
[database recovery](../operations/database) before scaling listener ownership.
