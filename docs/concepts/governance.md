---
title: Governance model
sidebar_position: 4
---

# Governance model

Wasl treats governance as a request path, not a separate report. A policy decision can be made at
authoring time, deployment time, subscription time, or call time; the decision is recorded with the
tenant and identity that produced it.

## The shared access chain

1. An operator authors an artifact and an immutable revision in Studio.
2. A revision is deployed to a named fleet after capability and governance checks.
3. A Product publishes selected APIs, AI routes, event endpoints, or MCP servers.
4. A Plan defines the public model catalog, quotas, limits, and tool scope.
5. An App receives an API key or OAuth credential and subscribes to the Product and Plan.
6. The runtime resolves the credential to the tenant, App, subscription, and permitted surface.
7. Policies, rate limits, quota, egress checks, and audit writers run on the request path.

Plans are not a convenience alias: the subscription's plan snapshot freezes the consumer contract at
subscription time. New plan edits affect new subscriptions; existing snapshots remain stable until
the operator changes the subscription.

## Policy categories

The unified policy engine groups built-in policies across authentication, rate limiting, security and
validation, traffic management, and AI governance. Attach only the controls the surface needs, then
validate their order and fail-closed behavior before production.

## Evidence and audit

Privileged Studio actions write immutable audit rows. AI routes can require evaluation evidence before
deployment or promotion. MCP discovery and calls are filtered by grant and recorded whether allowed
or denied. Correlation IDs connect gateway, worker, policy, and adapter events; payloads in trace
timelines are truncated.

## Current versus optional behavior

- Database-backed mode is recommended for production and required by the production profile.
- Redis is required when a deployment declares clustered mode; a cluster claim without reachable
  Redis is refused rather than silently running node-local state.
- MCP served transport is an Enterprise Preview surface with a constrained topology. Its governed
  external egress is separately allowlisted.

## Next step

Read [AI governance](../governance/ai-governance) or [MCP governance](../governance/mcp-governance),
then verify a real request using [first governed request](../getting-started/first-request).
