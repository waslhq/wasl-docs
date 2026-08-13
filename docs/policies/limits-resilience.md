---
title: Limits and resilience policies
sidebar_position: 5
---

# Limits and resilience policies

Rate limits protect request concurrency; quotas cap cumulative use; spike arrest smooths timing;
circuit breakers isolate failing dependencies; response cache avoids repeated safe work. These are
different controls and should not be substituted for one another.

## Choose the control

| Need | Policy | Typical key | Failure |
| --- | --- | --- | --- |
| Smooth continuous request rate | `rate.limit` | App/tenant | `429` |
| Simple reset window | `rate.limit.fixed` | App/tenant | `429` |
| Rolling request count | `rate.limit.sliding` | App/tenant | `429` |
| Daily/weekly/monthly budget | `quota` | App/Plan | `429` |
| Even spacing | `traffic.spike-arrest` | App/IP/route | `429` |
| Failing upstream isolation | `traffic.circuitbreaker` | Tenant/target | `503`/fallback |
| Safe repeated reads | `traffic.response-cache` | Tenant/route/vary | cache hit |

## Studio workflow

1. Identify the consumer key: App for fair consumer limits, tenant for shared protection, or a
   carefully reviewed IP key at the edge.
2. Add request limits before Flow/target work.
3. Add quota and cost caps at the Product/Plan or AI route where usage is accounted.
4. Add circuit/retry around a target, not around the entire request indiscriminately.
5. Enable Redis and `GATEWAY_CLUSTER_MODE=true` before scaling stateful runtimes.
6. Test under a bounded load and inspect `429`/`503` traces.

## Redis and cluster honesty

Redis-backed policies share state across gateway nodes. In-memory fallback is appropriate only for a
single node. With cluster mode enabled, a node that cannot reach Redis must refuse to start rather
than silently enforce node-local limits.

## Ordering guidance

1. Authenticate/resolve App before using an App key.
2. Apply size/threat protections before expensive parsing or Flow work.
3. Apply rate/spike/quota before provider or backend calls.
4. Open a circuit around the target call and classify retryable failures.
5. Lookup cache before the target; store only successful safe responses after it.

## Retry and circuit example

```json
{
  "type": "traffic.circuitbreaker",
  "failureThreshold": 3,
  "timeoutMs": 5000,
  "recoveryTimeMs": 60000,
  "fallbackResponse": {
    "statusCode": 503,
    "body": "{\"error\":\"dependency unavailable\"}"
  }
}
```

Retry only idempotent or explicitly deduplicated operations. Keep attempts and backoff bounded; a
retry policy does not make a non-idempotent write safe.

## Cache safety

Default to `cacheAuthenticated: false`, a tenant scope, a short TTL, and an explicit `varyBy` list.
Do not use global cache for personal, tenant-private, authorization-sensitive, or secret-bearing
responses. Memory backend is per-node; Redis is shared.

## Failure modes

| Symptom | Check |
| --- | --- |
| `429` immediately | Key strategy, current Plan snapshot, Redis state, and window/bucket configuration. |
| Limits differ per replica | Cluster mode/Redis configuration and node health. |
| `503` fallback persists | Circuit state, target health, recovery interval, and upstream error classification. |
| Stale/personal response | Cache scope, `varyBy`, `cacheAuthenticated`, and invalidation policy. |
| Retry storm | Attempt count, backoff, circuit threshold, and idempotency key. |

## Next step

Pair these controls with [authentication](authentication) and [validation/threat protection](validation-threat),
then verify behavior through [analytics](../operations/analytics).
