---
title: Terminology
sidebar_position: 4
---

# Terminology

| Term | Meaning |
| --- | --- |
| **Control plane** | Studio and Portal services that author, govern, publish, and operate resources. |
| **Data plane** | A runtime process that handles API, AI, Event, Worker, or MCP traffic. |
| **Runtime** | A registered process with a type, identity, version, and capability set. |
| **Fleet** | Named placement and configuration scope for one runtime type. |
| **Tenant** | Isolation boundary for users, resources, credentials, deployments, usage, and audit. |
| **Bundle** | Versioned package of APIs, flows, resources, targets, policies, and optional triggers. |
| **Revision** | Immutable snapshot of a bundle or governed route/endpoint. |
| **Deployment** | Database record binding an artifact revision to a fleet. |
| **Product** | Published collection of APIs, AI routes, events, or MCP servers. |
| **Plan** | Access and governance contract attached to a Product. For AI it defines the public model catalog. |
| **App** | Consumer identity that owns credentials and subscriptions; in MCP it is the normal agent identity. |
| **Subscription** | An App-to-Product-to-Plan binding with a frozen plan snapshot. |
| **AI System** | Accountable record for an AI business or technical system, including owners, risk, oversight, and evidence links. |
| **MCP server** | Named grouping of served tools or an approved external egress entry. |
| **Grant** | Per-agent, per-server scope that filters discovery and controls tool calls. |
| **Control port** | Private health and management port for a data plane; not consumer ingress. |
| **Preview** | Optional or constrained behavior whose support boundary is not the same as a generally supported surface. |

## Deprecated or compatibility terms

- `api-gateway` is the current runtime type; `gateway` is a deprecated read-only alias.
- `dev`, `staging`, and `prod` remain usable fleet slugs but carry no special behavior. Operators may
  name fleets freely.
- `/api/bundles` is the primary Studio REST route; `/api/packages` remains a compatibility alias.

## Next step

Return to [Getting started](../getting-started) or use the [ports reference](ports) while configuring
an ingress.
