---
title: AI Gateway
sidebar_position: 3
---

# AI Gateway

The AI Gateway is a dedicated data plane on port `8092` with an internal control port `8192`. It
routes an OpenAI-shaped request through an approved provider profile, an AI route, a Product and
Plan, and the consumer's App credential.

## Current HTTP surface

- `POST /v1/chat/completions` — buffered or SSE streaming chat responses.
- `POST /v1/embeddings` — buffered embeddings for qualified providers/models.
- `GET /v1/models` — subscription- and plan-filtered model catalog.
- `GET /v1/jobs/{jobId}` — disabled by default and non-durable Preview when enabled; not a Batch API.

`/v1/responses`, images, audio, realtime, batch/files, and fine-tuning are outside the current
surface. Provider and model support is qualification-specific: OpenAI, Anthropic, and Gemini have
protected evidence for named revisions; Azure OpenAI, Vertex, and Bedrock remain Preview until
their contracts are qualified. Check the owner's capability matrix before selecting a model.

## Call shape

```bash
AI_BASE_URL="http://<tenant-slug>.<fleet-slug>.localhost:8092/v1"
AI_KEY="<app-credential>"

curl -s "${AI_BASE_URL}/chat/completions" \
  -H "Authorization: Bearer ${AI_KEY}" \
  -H 'Content-Type: application/json' \
  -d '{
    "model": "<plan-allowed-model>",
    "messages": [{"role": "user", "content": "Say hello in one sentence."}]
  }'
```

Set `"stream": true` or request `Accept: text/event-stream` for OpenAI `chat.completion.chunk`
SSE frames. Provider-native shapes are translated server-side; metadata such as correlation ID,
route, provider, fallback, and cost is exposed in `X-WASL-*` response headers.

## Operator order

1. Approve a provider profile and keep its credential in a secret reference.
2. Register and review an AI System, including owners, purpose, risk tier, and data sensitivity.
3. Create an AI route with provider references, plugins, and limits.
4. Record evaluation evidence for the exact route revision and model profile.
5. Publish the route through a Product and Plan with allowed models, quotas, and caps.
6. Subscribe an App and issue its credential.

Deployment or promotion can be rejected when required evaluation evidence is missing, stale, revoked,
future-dated, failed, or for a different revision. See [AI governance](../governance/ai-governance)
for the lifecycle and evidence model.

## Next step

Use [OpenAI-shaped request verification](../getting-started/verify) and keep the [ports reference](../reference/ports)
near your client configuration.
