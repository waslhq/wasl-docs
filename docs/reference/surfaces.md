---
title: Supported surfaces
sidebar_position: 3
---

# Supported surfaces

This page is a deliberately short support boundary. Provider, client, and transport details can
change; use the generated compatibility matrices in an owner-approved release for exact qualification.

## API Gateway

The API Gateway serves bundle-defined HTTP APIs, Flow(JS), direct proxies, mocks, policies, targets,
adapters, and deployment-aware tenant/fleet routing. Flow execution uses GraalJS and the documented
request/response bindings.

## AI Gateway

The declared OpenAI-shaped surface is:

- `POST /v1/chat/completions` — buffered and SSE responses.
- `POST /v1/embeddings` — buffered embeddings for qualified provider/model combinations.
- `GET /v1/models` — plan-filtered model catalog.
- `GET /v1/jobs/{jobId}` — disabled by default and Preview when enabled.

Responses and streaming frames use OpenAI shapes; provider-native payloads are translated server-side.
OpenAI, Anthropic, and Gemini have protected evidence for named revisions. Azure OpenAI, Vertex, and
Bedrock are Preview until their protected contracts are qualified. Other OpenAI endpoints are outside
the current declared surface.

## Event Gateway

HTTP produce and consume are available over records, batch records, SSE, long-poll, and offset commit
endpoints backed by Kafka-compatible brokers. Native Kafka protocol proxying is outside the current
declared HTTP surface.

## Worker

The Worker accepts authenticated job submissions, status polling, cancellation, DLQ replay, schedules,
and listener/event fan-out. Jobs resolve to deployed bundle and Flow targets and can run pinned or
current deployed revisions.

## MCP Gateway

The served surface is stateless Streamable HTTP at `POST /mcp/<server-slug>` for revision
`2026-07-28`; `GET` and `DELETE` answer `405`, and no `initialize` handshake or session header is
used. The governed egress proxy remains dual-era for approved upstreams. The runtime is Enterprise
Preview with constrained topology; check the compatibility matrix before multi-replica adoption.

## Next step

Use [terminology](terminology) to translate UI labels into runtime records, then choose a [gateway guide](../gateways).
