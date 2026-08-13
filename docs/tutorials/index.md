---
title: End-to-end tutorials
sidebar_position: 1
---

# End-to-end tutorials

These tutorials follow connected control-plane and data-plane journeys. They use placeholders for
credentials and infrastructure; replace them only in your local shell or secret provider. Each
journey ends with a verification step and an operational failure path.

## Choose a journey

- [Build and publish an HTTP API](http-api) — the complete bundle, Flow, policy, deployment, and
  consumer entitlement path.
- [Govern an AI application](ai-application) — provider, AI System, route, evaluation evidence,
  plan model limits, streaming, and lifecycle controls.
- [Publish MCP tools](mcp-served) — expose a deployed Wasl capability as a stateless governed MCP
  server and manage grants.
- [Govern an external MCP server](mcp-external) — quarantine an upstream catalog, approve drift,
  and call it through the egress decision path.
- [Connect an event to a Worker](event-worker) — broker source, contract, endpoint, listener,
  durable jobs, retries, DLQ, and trace.

## Shared assumptions

1. You can sign in to Studio as a tenant administrator or developer with the required write scope.
2. PostgreSQL is reachable and the schema has been applied through the explicit migration workflow.
3. The target runtime is deployed to a named fleet. A fleet is placement plus environment-specific
   configuration; it is not a marketing tier.
4. Credentials are issued by Portal or Studio. The examples never contain a real key, token, or
   provider secret.

## How to use these pages

Run the steps in order when learning the platform. When operating an existing tenant, jump to the
section that matches the current artifact state and use the verification table before changing
anything. The [entitlement guide](../publish/entitlements) is useful whenever authentication
works but access is still denied.

## Next step

Start with [prerequisites](../getting-started/prerequisites) if this is a new checkout, or choose
the [HTTP API journey](http-api) for the smallest complete path.
