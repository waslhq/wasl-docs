---
title: Plugins and adapters
sidebar_position: 4
---

# Plugins and adapters

Plugins extend Flow(JS), listeners, connection handling, discovery, and telemetry. They are installed
and governed through the Marketplace/Installed Plugins workflow, then configured per tenant/global
scope and fleet/environment. An installed plugin is not automatically production-qualified.

- [Plugin architecture](architecture) — manifest, runtime lifecycle, scopes, trust, and recovery.
- [Marketplace operations](marketplace) — browse, install, configure, test, upgrade, and uninstall.
- [Adapter SDK and TCK](adapter-sdk) — contributor contract, compatibility, signing, and tests.
- [Adapter catalog](adapters) — JDBC, Kafka, Mongo, Redis, RabbitMQ, OpenSearch, object storage,
  AWS messaging, MQTT, pgvector, and declarative connectors with maturity labels.

## Built-in versus external

| Type | Ownership | Install boundary |
| --- | --- | --- |
| Built-in/core | Shipped with Wasl and first-party catalog | Available according to runtime/module packaging |
| Marketplace external | Tenant/global plugin artifact | Signature/trust/compatibility and operator approval |
| Declarative connector | `connector.yaml` definition interpreted by the engine | Schema and egress review; no Java plugin required |

## Configuration layering

The plugin artifact and manifest identify the implementation. Runtime configuration resolves in this
order: plugin ID → scope (tenant/global) → fleet/environment. Keep credentials in secret references
and configure the same plugin separately when fleets need different brokers, databases, or endpoints.

## Next step

Start with [plugin architecture](architecture), then choose an [adapter](adapters) for a Flow.
