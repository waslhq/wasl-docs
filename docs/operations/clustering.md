---
title: Clustering and Redis honesty
sidebar_position: 9
---

# Clustering and Redis honesty

Wasl can run one data-plane process without Redis. When multiple replicas share traffic, set
`GATEWAY_CLUSTER_MODE=true` on every node and provide reachable Redis. Cluster mode is an explicit
claim that shared rate-limit, quota, circuit-breaker, and cache state is available; a node that
cannot reach Redis refuses to start.

## Rollout checklist

1. Provision Redis with network, authentication, persistence, and monitoring appropriate to the
   deployment.
2. Set cluster mode and the runtime's Redis configuration on every replica, not only the first.
3. Start one replica, verify readiness and shared policy state, then scale out.
4. Exercise a rate limit, quota, circuit, and cache path from two replicas and compare decisions.

## What clustering does not provide

Redis does not make the database, provider, broker, or downstream service highly available. It does
not replicate in-flight Flow state or guarantee exactly-once business delivery. Worker listener
ownership still requires one process to own a trigger path.

## Failure modes

- Replica refuses to start: Redis is unreachable or cluster configuration is incomplete; fix the
  network/authentication path instead of unsetting cluster mode.
- Inconsistent rate limits: one node is not in cluster mode or uses a different Redis namespace.
- Cache/circuit appears reset: inspect Redis persistence, key scope, and runtime version before
  replaying requests.

## Next step

Use [fleets and health](fleets) to verify registration and [logs and alerts](logs-alerts) to monitor
Redis latency and refusal events.
