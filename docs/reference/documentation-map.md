---
title: Documentation map
sidebar_position: 1
---

# Documentation map

Wasl has two control-plane experiences and five workload runtimes. Use the map below to choose a
task path instead of reading the platform linearly.

## Start by role

| Role | First page | Then |
| --- | --- | --- |
| Developer building an integration | [Build and publish an HTTP API](../tutorials/http-api) | [Flow(JS)](../build/flow-js), [target servers](../build/target-servers), [traces](../operations/traces) |
| Platform operator | [Install and run](../getting-started/install) | [fleets](../operations/fleets), [deployments](../build/deployments), [production safety](../operations/production) |
| Security reviewer | [Security overview](../security) | [threat model](../security/threat-model), [identity providers](../security/identity-providers), [egress controls](../security/egress) |
| AI governance reviewer | [Govern an AI application](../tutorials/ai-application) | [AI governance](../governance/ai-governance), [AI policy controls](../policies/ai), [cost and evidence](../operations/analytics) |
| Plugin or adapter author | [Plugin architecture](../plugins/architecture) | [Adapter SDK/TCK](../plugins/adapter-sdk), [marketplace](../plugins/marketplace), [adapter maturity](../plugins/adapters) |
| API or MCP consumer | [Developer Portal](../publish/portal) | [entitlements](../publish/entitlements), [gateway guides](../gateways), [troubleshooting](../operations/troubleshooting) |

## Learn the model

1. [Platform model](../concepts/platform-model) explains control plane, data plane, tenants, fleets,
   bundles, revisions, and policy enforcement.
2. [Bundles and APIs](../build/bundles-apis) explains what Studio authors and what a runtime loads.
3. [Publish and consume](../publish) explains Products, Plans, Apps, subscriptions, and credentials.
4. [Entitlement resolution](../publish/entitlements) explains why a request can be authenticated
   and still receive `403` or an empty discovery result.

## Work by gateway

- [API Gateway](../gateways/api) for synchronous HTTP and Flow(JS).
- [AI Gateway](../gateways/ai) for OpenAI-shaped chat, embeddings, models, and guarded provider
  routes.
- [Event Gateway](../gateways/event) for HTTP produce/consume, SSE, and long-poll.
- [Worker](../gateways/worker) for durable jobs, schedules, retries, and listener fan-out.
- [MCP Gateway](../gateways/mcp) for stateless served tools and separately governed external egress.

## Operate and verify

- [Analytics](../operations/analytics) covers dashboards, usage, AI cost, and evidence boundaries.
- [Traces](../operations/traces) covers correlation IDs and request timelines.
- [Logs and alerts](../operations/logs-alerts) covers structured sinks, dead-letter export, and
  alert handling.
- [Fleet operations](../operations/fleets), [database recovery](../operations/database), and
  [clustering](../operations/clustering) cover runtime health and stateful dependencies.
- [Troubleshooting](../operations/troubleshooting) groups common 401/403/404/409/429/5xx symptoms.

## Reference boundaries

- [Wire surfaces](wire-surfaces) lists stable public ingress and protocol boundaries. It does not
  promise internal controller endpoints.
- [Environment variables](environment) lists safe configuration names and whether they apply to
  local, production, or Preview operation.
- [Terminology](terminology) keeps Studio labels and runtime concepts aligned.
- [Documentation versioning](versioning) explains owner-approved release snapshots.

## Next step

If this is your first run, follow [prerequisites](../getting-started/prerequisites), then complete
the [HTTP API tutorial](../tutorials/http-api). For a source-grounded coverage inventory, maintainers
should read the repository-root `docs-coverage.md` file.
