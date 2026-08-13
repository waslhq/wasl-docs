---
title: Wire-surface index
sidebar_position: 5
---

# Wire-surface index

Use this page to choose a stable public ingress. It intentionally omits Studio's internal
controller inventory and generated schema details; those can change between owner-approved
releases. Runtime authentication and policy checks apply at each surface. Product/Plan
entitlements, agent grants, or event subscriptions are additional checks on the surfaces that
publish them; a route that is not published through those models may follow a different configured
authorization path. Follow the gateway guide for the required credential and selectors.

## Data-plane ingress

| Runtime | Base | Stable examples |
| --- | --- | --- |
| API Gateway | `http://<tenant>.<fleet>.<host>:8090` | Bundle-defined API path, direct proxy, or mock. |
| Event Gateway | `http://<tenant>.<fleet>.<host>:8091` | `POST /events/<endpoint-id>/records` or `:batch`; SSE, long-poll records, and offset commit. |
| AI Gateway | `http://<tenant>.<fleet>.<host>:8092/v1` | `POST /chat/completions`, `POST /embeddings`, `GET /models`; async jobs are Preview. |
| Worker | `http://<tenant>.<fleet>.<host>:8093` | `POST /jobs`, `GET /jobs/<job-id>`, cancellation, and DLQ replay; all require a Bearer portal App key when auth is enabled. |
| MCP Gateway | `http://<tenant>.<fleet>.<host>:8094` | Stateless `POST /mcp/<server-slug>`; approved egress uses `/mcp/egress/<entry-id>`. |

The exact API, event, job, server, and tool identifiers come from the tenant's published resources.
Do not substitute a bare `localhost` URL for a tenant/fleet hostname except in a local shortcut that
the relevant guide labels explicitly.

## Control-plane ingress

Studio listens on `9090` and Portal on `9091` (Portal UI development server: `3000`). Runtime
control ports `8190`–`8194` are cluster-internal and should not be exposed to consumers. Prefer
`/health/live` and `/health/ready` on the public runtime port for new probes; `/control/health` is a
compatibility alias.

## Protocol notes

- API and Event requests use the credential/header shown by their guide; a published resource is
  not public by default.
- AI responses use OpenAI-shaped buffered or SSE frames on the declared `/v1` surface.
- MCP served requests use stateless Streamable HTTP revision `2026-07-28` with mirrored metadata
  headers and no session handshake.

## Next step

Read [supported surfaces](surfaces) for qualification boundaries and [Ports](ports) before making
an edge or firewall change.
