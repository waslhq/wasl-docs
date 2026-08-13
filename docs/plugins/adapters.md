---
title: Adapter and connector catalog
sidebar_position: 5
---

# Adapter and connector catalog

The first-party catalog has different maturity levels. **Production** rows meet the repository's
documented production bar; **beta** rows have real drivers but missing evidence in one or more areas;
**preview** behavior may change. Trust tier and maturity are separate.

## Connector matrix

| Connector | Catalog ID | Maturity | Primary use | Start here |
| --- | --- | --- | --- | --- |
| JDBC | `wasl-jdbc` | Production | SQL queries/updates and bounded pools | Configure a fleet connection and use `adapters.query` |
| Kafka | `wasl-kafka` | Production | Produce/consume and Worker listeners | Use the [Event → Worker tutorial](../tutorials/event-worker) |
| Redis | `wasl-redis` | Production | Key/value and cache-adjacent operations | Keep credentials/commands scoped to tenant/fleet |
| pgvector | `wasl-pgvector` | Production | Vector retrieval for RAG | Pair with [AI policies](../policies/ai) and retention review |
| MongoDB | `wasl-mongodb` | Beta | Document operations | Test deep health and real backend before production |
| RabbitMQ | `wasl-rabbitmq` | Beta | Queue publish/consume | Verify listener ownership and DLQ behavior |
| OpenSearch | `wasl-opensearch` | Beta | Search/index operations | Review operation telemetry and egress |
| Object storage/S3 | `wasl-object-storage` | Beta | Object read/write | Use secret refs and bucket allowlists |
| AWS SQS/SNS | `wasl-aws-messaging` | Beta | AWS messaging | Test against approved AWS/local emulation |
| MQTT | `wasl-mqtt` | Beta | IoT/edge messaging | Review TLS, client identity, and reconnect behavior |
| Declarative connector | `wasl-httpbin-declarative` example | Beta | REST/GraphQL/SOAP through `connector.yaml` | Validate schema, auth, and egress before install |

The maturity labels above are source-derived and can change. Check the current parent connector
maturity matrix before making a production decision.

## Common adapter workflow

1. Install the plugin at global or tenant scope.
2. Configure connection profiles per fleet/environment using secret references.
3. Test connection from Studio.
4. Call the adapter through `adapters.query`, `adapters.update`, or `adapters.invoke` from Flow.
5. Create a new revision and deploy to the intended runtime/fleet.
6. Inspect adapter telemetry, trace, retries, and DLQ where applicable.

## Declarative connectors

`connector.yaml` describes REST, GraphQL, or SOAP operations without Java. The engine still applies
tenant/fleet configuration, auth, schema, and egress controls. OpenAPI can seed a connector, but
review every generated operation and secret reference.

## Safety checklist

- Confirm driver/client maturity and real-backend evidence.
- Keep connection pools bounded and timeouts explicit.
- Use TLS and secret refs; never paste credentials into Flow source.
- Define idempotency/retry semantics before enabling Worker listeners.
- Verify tenant isolation and fleet-specific config.
- Capture adapter errors/metrics without dumping payloads.

## Failure modes

| Symptom | Likely cause | Action |
| --- | --- | --- |
| Plugin alias not found | Scope/install or manifest alias mismatch | Check Installed Plugins and active tenant/fleet. |
| Connection test fails | Endpoint, driver, secret, or TLS issue | Run test in the exact environment and inspect redacted logs. |
| Works in Studio but not runtime | Revision lacks plugin/config or fleet differs | Recreate revision and compare fleet binding. |
| Pool exhaustion | Bounds too low or calls not closed | Tune pool/borrow timeout and inspect Flow lifecycle. |
| Listener duplicates | Multiple Worker owners | Keep one deployed listener owner per consumer group. |

## Next step

Read [Flow(JS)](../build/flow-js), then [Marketplace operations](marketplace) before using an
adapter in a production fleet.
