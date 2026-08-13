---
title: Wasl documentation
description: Learn the Wasl platform, run it locally, and operate its governed runtimes.
slug: /
sidebar_position: 1
---

# Wasl documentation

Wasl is a separated control plane and data plane for governed integration workloads. Studio and
Portal manage tenants, fleets, artifacts, products, plans, credentials, and evidence. Independent
data-plane runtimes handle API traffic, model-provider traffic, event streams, asynchronous jobs,
and MCP tool calls.

This site is organized around the jobs a platform team performs:

- **Understand** the platform model and governance boundaries.
- **Run** a local component or a complete development profile.
- **Validate** a first governed request and diagnose the common failure classes.
- **Operate** with production-safe defaults, explicit egress, and auditable access.
- **Publish and consume** through Products, Plans, Apps, subscriptions, and the Developer Portal.
- **Extend** the platform with governed plugins, adapters, and the adapter compatibility kit.

## Choose a path

- [Get started](getting-started) — prerequisites, installation, first request, and verification.
- [Follow an end-to-end tutorial](tutorials) — build an API, govern AI, publish MCP tools, or
  connect an Event source to Worker jobs.
- [Learn the platform model](concepts/platform-model) — control plane, data plane, fleets, tenants,
  and revisions.
- [Build and integrate](build) — bundles, Flow(JS), target servers, deployments, and OpenAPI import.
- [Model policies](policies) — execution order, the maintained built-in catalog, authentication,
  limits, threat protection, and AI-specific controls.
- [Publish and consume](publish) — Products, Plans, Apps, entitlements, and Portal onboarding.
- [Read by gateway](gateways) — concise guides for API, AI, Event, Worker, and MCP runtimes.
- [Review governance](governance/ai-governance) — AI and MCP lifecycle, access, and evidence.
- [Extend Wasl](plugins) — plugin lifecycle, marketplace trust, adapter SDK/TCK, and connector maturity.
- [Operate safely](operations) — analytics, database, clustering, deployment, and troubleshooting.
- [Secure identities and egress](security) — RBAC, providers, credentials, certificates, secrets, and incident response.
- [Look up a reference](reference) — ports, wire surfaces, environment names, and terminology.

## Support boundaries are part of the docs

The AI Gateway exposes a scoped OpenAI-compatible `/v1/*` surface; it is not a claim of universal
OpenAI API equivalence. MCP served traffic uses stateless Streamable HTTP at revision `2026-07-28`;
the governed egress path remains dual-era for approved upstreams. When a feature is Preview or
disabled by default, the relevant page labels that boundary instead of implying a production
guarantee.

## Next step

Start with the [documentation map](reference/documentation-map) if you are choosing a role. Use
[prerequisites](getting-started/prerequisites) for a checkout, or [first governed request](getting-started/first-request)
if the platform is already running.
