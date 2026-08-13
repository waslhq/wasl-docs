---
title: Event Gateway
sidebar_position: 4
---

# Event Gateway

The Event Gateway serves governed produce and consume endpoints on port `8091` with control APIs on
`8191`. It fronts Kafka-compatible brokers and exposes HTTP, SSE, and long-poll flows.

## Configure the path

1. Register and test a Kafka-compatible cluster in Studio.
2. Discover a topic and promote it to an event source.
3. Create an event contract and endpoint with produce/consume policies.
4. Publish the endpoint, then deploy it to an `event-gateway` fleet.
5. Publish access through an Event Product and Plan; subscribe an App.

A published endpoint with no fleet deployment serves nowhere. The hostname selects the tenant and
fleet:

```text
http://<tenant-slug>.<fleet-slug>.localhost:8091/events/<endpoint-id>
```

## Produce

The Event Gateway uses the App API key in `x-api-key` for the HTTP produce path:

```bash
EVENT_BASE_URL="http://<tenant-slug>.<fleet-slug>.localhost:8091"
EVENT_KEY="<app-api-key-secret>"

curl -s -X POST "${EVENT_BASE_URL}/events/<endpoint-id>/records" \
  -H "x-api-key: ${EVENT_KEY}" \
  -H 'Content-Type: application/json' \
  -d '{"key":"order-123","value":{"status":"created"}}'
```

Batch produce is available at `/events/<endpoint-id>/records:batch`.

## Consume

SSE uses a subscription ID:

```bash
curl -N "${EVENT_BASE_URL}/events/<endpoint-id>/stream?subscriptionId=<subscription-id>" \
  -H "x-api-key: ${EVENT_KEY}"
```

`EVENT_BASE_URL` uses the tenant/fleet hostname that selects placement. Omit the fleet segment only
when the tenant's default fleet is the intended target; `localhost:8091` is not a substitute for a
routed tenant in this guide.

Long-poll uses `/subscriptions/<subscription-id>/records`; commit offsets through the matching
`/commit` endpoint. The subscription is an App entitlement, not an unauthenticated topic handle.

## Troubleshoot

- `404`: confirm the endpoint exists, is published, and is deployed to the requested fleet.
- Validation error: compare the payload with the event contract.
- Unauthorized: confirm the App is subscribed to the Event Product and the key is valid.
- Empty stream: check broker health, topic records, and subscription offsets.

## Next step

Read [fleets and tenancy](../concepts/fleets-tenancy) for endpoint placement and [Worker](worker) for
async fan-out after a successful produce.
