---
title: Publish and consume
sidebar_position: 3
---

# Publish and consume

Wasl separates operator publication from consumer use. Studio authors and publishes Products/Plans;
Portal consumers create Apps, subscribe, obtain credentials, and call only the surfaces their active
entitlement allows.

- [Products, Plans, Apps, and subscriptions](products-plans) — snapshots, approval, and lifecycle.
- [Entitlement resolution](entitlements) — the chain behind `401`, `403`, hidden models, and empty
  tool discovery.
- [Developer Portal](portal) — catalog, App onboarding, API keys, OAuth client credentials, testing,
  and usage.

## Supported publication surfaces

| Surface | Published object | Consumer credential |
| --- | --- | --- |
| API | Bundle operation | App API key, Basic, JWT/OAuth2, or mTLS according to policy |
| AI | Route/model profile | App key or bearer, with Plan model catalog |
| Event | Event endpoint | App key/bearer and subscription |
| MCP served | Served server/tool scope | Bearer/App credential and agent grant |
| MCP external | Approved external entry/tool scope | Bearer/App credential and egress grant |

## Studio versus Portal

| Studio operator workflow | Portal consumer workflow |
| --- | --- |
| Create Product and Plan | Discover published catalog |
| Select bundles/routes/events/MCP tools | Create an App or use an assigned App |
| Approve subscription requests; freeze/revoke MCP grants or credentials | Subscribe/request access when allowed |
| Configure quotas, model caps, and policies | Generate/retrieve a credential once |
| Inspect fleet deployment and audit logs | Test an API and review usage |

## Next step

Read [Products and Plans](products-plans), then follow the [HTTP API tutorial](../tutorials/http-api)
or [MCP tutorial](../tutorials/mcp-served).
