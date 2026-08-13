---
title: Gateways
sidebar_position: 1
---

# Gateway overview

Wasl keeps five data-plane runtimes separate while sharing tenant resolution, Products and Plans,
policy enforcement, fleet placement, deployment records, and correlation IDs.

| Runtime | Public surface | Default control port | Best for |
| --- | --- | ---: | --- |
| [API Gateway](api) | HTTP APIs on `8090` | `8190` | Flows, direct proxies, mocks, and policy-wrapped APIs |
| [AI Gateway](ai) | OpenAI-shaped `/v1/*` on `8092` | `8192` | Governed model-provider routing |
| [Event Gateway](event) | HTTP produce/consume on `8091` | `8191` | Kafka-compatible events, SSE, and long-poll |
| [Worker](worker) | Job API on `8093` | `8193` | Durable async Flow execution, schedules, retries, and DLQ |
| [MCP Gateway](mcp) | Streamable HTTP `/mcp/*` on `8094` | `8194` | Governed agent tools and approved egress (Preview) |

The control ports are internal health and management surfaces. Route consumer traffic through the
public port and apply the tenant and fleet hostname rules in [Fleets and tenancy](../concepts/fleets-tenancy).

## Choose by workload

- Need a request/response API? Start with [API Gateway](api).
- Need an OpenAI-compatible client? Start with [AI Gateway](ai), then read [AI governance](../governance/ai-governance).
- Need streaming or event offsets? Start with [Event Gateway](event).
- Need retries, leases, or dead-letter handling? Start with [Worker](worker).
- Need a curated tool surface for agents? Start with [MCP Gateway](mcp), then read [MCP governance](../governance/mcp-governance).
