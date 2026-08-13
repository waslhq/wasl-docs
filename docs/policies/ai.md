---
title: AI policy controls
sidebar_position: 7
---

# AI policy controls

AI route plugins govern provider calls beyond ordinary HTTP authentication. The route order is
request-sensitive: controls may run before the provider, around a fallback loop, or after the
response.

```mermaid
flowchart LR
  Auth[Auth and plan] --> Prompt[Prompt management]
  Prompt --> RAG[RAG context]
  RAG --> PIIPre[PII pre]
  PIIPre --> Guard[Guardrail]
  Guard --> LimitsPre[Limits pre]
  LimitsPre --> CacheLookup[Semantic cache lookup]
  CacheLookup --> Provider[Provider retry circuit fallback]
  Provider --> PIIpost[PII post]
  PIIpost --> CacheStore[Semantic cache store]
  CacheStore --> LimitsPost[Limits post]
  LimitsPost --> Cost[Quota and cost evidence]
  Cost --> Response[OpenAI-shaped response]
```

## Route plugin responsibilities

| Plugin/control | What it governs | Failure to expect |
| --- | --- | --- |
| `auth` | App/bearer, tenant, Product/Plan | `401`/`403` |
| `prompt-management` | Approved templates and versions | Missing/forbidden prompt revision |
| `rag` | Approved retrieval source/context | Retrieval unavailable or context policy denial |
| `pii` | Detect/redact sensitive input/output | Block/redact according to mode |
| `guardrail` / `ai.guardrail` | Prompt injection, secrets, categories, output validity | Typed guardrail denial or provider guardrail failure |
| `limits` | Request/token/resource caps | `429`/size denial |
| `retry`, `circuit-breaker`, fallback | Provider resilience | Fallback exhausted/`503` |
| `semantic-cache` | Safe cache lookup/store | Miss or cache disabled by privacy boundary |
| `quota`, `cost` | Usage and budget accounting | `429` or cost-cap denial |

## Safe configuration order

1. Create a provider profile and secret ref.
2. Bind an AI System and route revision.
3. Enable only checks with a test fixture and documented owner.
4. Keep PII/guardrail actions explicit (`block`, `redact`, or `log` where supported).
5. Set token/rate/quota/cost caps on both route and consumer Plan where needed.
6. Evaluate the exact route/model profile before deployment.

## AI System and evidence boundary

An AI policy protects a request; it does not replace the AI System registry. Evaluation evidence is
qualified by route revision and model profile. Provenance should store dataset/artifact references and
digests, not raw prompts/outputs by default. Retention settings govern how usage/traces/audit/evidence
remain available.

## Provider egress and transparency

AI provider calls pass the SSRF/egress guard. Keep model-provider and MCP egress allowlists separate.
When `AI_TRANSPARENCY_HEADER=on`, responses include the configured AI generation/provider-model
headers. These headers are evidence metadata, not a claim that a model is accurate or safe.

## Failure modes

| Symptom | Boundary | Action |
| --- | --- | --- |
| Guardrail blocks valid fixture | Policy category/threshold | Inspect finding and tune with owner-approved tests. |
| PII appears downstream | Wrong phase or masking mode | Verify pre/post PII stages and target logging. |
| Model not allowed | Plan catalog | Add the model only after governance/evaluation review. |
| Provider timeout | Egress/health/circuit | Check allowlist, provider status, retry budget, and fallback. |
| Cost record missing | Quota/cost post stage or retention | Inspect route chain and usage store health. |

## Next step

Complete the [AI application tutorial](../tutorials/ai-application), then review [analytics](../operations/analytics)
for usage and evidence.
