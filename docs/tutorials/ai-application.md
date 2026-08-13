---
title: Govern an AI application
sidebar_position: 3
---

# Govern an AI application

This journey turns a provider connection into a governed AI route. It deliberately keeps provider
credentials, AI System status, route revision, evaluation evidence, deployment, consumer plan, and
usage evidence as separate records.

```mermaid
flowchart LR
  Secret[Secret reference] --> Provider[Provider profile]
  Provider --> Route[AI route and plugins]
  System[AI System record] --> Route
  Route --> Eval[Evaluation run and approval]
  Eval --> Fleet[Development fleet deployment]
  Fleet --> Plan[Product and Plan model catalog]
  Plan --> App[App credential and subscription]
  App --> Request[Buffered or streaming request]
  Request --> Controls[Guardrail PII limits quota cost]
  Controls --> Evidence[Trace provenance retention oversight]
  Evidence --> Lifecycle{System status}
  Lifecycle -->|suspend| Stop[Promotion and traffic blocked]
  Lifecycle -->|retire| Terminal[Terminal record]
```

The AI Gateway is OpenAI-shaped at its data plane, but the request is not an anonymous provider
proxy. Provider, route, plan, and AI System controls must agree before a model call is allowed.

## Before you begin

- Start Studio and the AI Gateway, with a database-backed tenant selected.
- Decide the AI System's purpose, owners, affected populations, risk tier, data sensitivity, and
  human oversight mode before configuring a route.
- Obtain a provider credential through a secret provider. This page never asks you to paste a
  provider key into a route or shell.
- Decide which models the consumer Plan may see. The Plan model catalog is an allowlist, not a
  display-only label.

```bash
AI_BASE_URL="http://<tenant-slug>.<fleet-slug>.localhost:8092"
APP_API_KEY="<portal-issued-app-api-key>"
test -n "${APP_API_KEY}" && test "${APP_API_KEY}" != "<portal-issued-app-api-key>" \
  || { echo "Set APP_API_KEY in the local shell before invoking" >&2; exit 1; }
```

## 1. Register a provider profile and secret reference

In Studio **Design → AI Providers**:

1. Select the provider type and an owner-approved base URL/region.
2. Choose a secret reference backed by the configured vault/provider. A route stores the reference,
   not the secret value.
3. Set the provider status and governance mode. A provider profile that is disabled, missing a
   credential, or outside the egress allowlist must fail closed.
4. Run the provider connection/health check from the control plane and record the result.

Provider qualification is not uniform. OpenAI, Anthropic, and Gemini have protected evidence for
named revisions; Azure OpenAI, Vertex, and Bedrock remain Preview in the declared surface. Confirm
the [supported surfaces](../reference/surfaces) page before selecting a Preview provider.

## 2. Create the AI System record

Open **Design → AI Systems** and create a record with:

- purpose/process and accountable business owner;
- technical owner and affected populations;
- risk tier and risk classification;
- data sensitivity and decision impact;
- human oversight mode;
- lifecycle status, initially `draft`.

The lifecycle is non-linear. A system may move `draft → under_review → approved → active`, but it
can return to review, become `suspended`, or be retired. `retired` is terminal. A prohibited-risk
system cannot reach `approved` or `active`; high-risk records need an allowed oversight mode.

## 3. Define the route and plugins

In **Design → AI Routes**, create a route revision that references the provider profile and an
OpenAI-shaped compatibility path. Configure only controls you can verify:

- `auth` resolves the App and subscription;
- `prompt-management` and `rag` add approved context when required;
- `pii` runs before and/or after provider execution according to the data policy;
- `guardrail` rejects prohibited content or prompt injection according to the configured mode;
- `limits`, `quota`, and `cost` cap resource use;
- `retry`, `circuit-breaker`, and fallback providers handle provider failure;
- `semantic-cache` is enabled only when cache keys and privacy boundaries are understood.

Bind the route to the AI System and keep the route revision immutable after evaluation. The route
is a request policy bundle; it is not the system's purpose or evidence record.

## 4. Produce evaluation evidence

In the AI System detail view, open **Evaluations**:

1. Create an evaluation suite with a dataset provenance reference and metric definitions.
2. Run it against the exact route revision and `modelProfileKey` that the fleet will use.
3. Record metric values, artifact digest, evaluator, and independent review decision. Do not store
   raw prompts, outputs, or samples in the evidence row by default.
4. Resolve failures, stale evidence, mismatched model profiles, and expiry before promotion.

Promotion rejects missing, failed, stale, future-dated, expired, revoked, or mismatched evidence
with `AI_EVALUATION_REQUIRED`. Evidence from another route revision is not interchangeable.

## 5. Deploy to a development fleet

1. Move the AI System to `approved` only after required oversight and evidence exist.
2. Deploy the route revision to a development AI fleet through **Operate → Deployments**.
3. Verify the runtime heartbeat and route revision on that fleet.
4. Promote the same reviewed revision only after the development request and trace are understood.

Deployment is a control-plane operation. Provider secrets and fleet-specific egress settings are
resolved at runtime; do not copy credentials into a route file.

## 6. Publish a model catalog through Product and Plan

In **Publish → Products**:

1. Add the AI route to a Product.
2. Create a Plan model catalog that lists only allowed model profiles.
3. Set token/rate quota and cost caps. A Plan may expose a route while hiding models the consumer
   should not call.
4. Set the Product and Plan to **Active**, create or select an App, and subscribe it. The plan
   snapshot captured for that subscription is the model/limit contract used by the runtime.
5. Issue an App key or OAuth credential through the normal Portal workflow.

The [entitlements guide](../publish/entitlements) covers the distinction between a valid bearer/key,
an active subscription, and a model allowed by the Plan snapshot.

## 7. Invoke buffered and streaming requests

Buffered request:

```bash
curl -sS -X POST "${AI_BASE_URL}/v1/chat/completions" \
  -H "x-api-key: ${APP_API_KEY}" \
  -H 'content-type: application/json' \
  -d '{
    "model": "<plan-allowed-model>",
    "messages": [{"role":"user","content":"Return the word acknowledged."}],
    "stream": false
  }'
```

Streaming request:

```bash
curl -N -X POST "${AI_BASE_URL}/v1/chat/completions" \
  -H "x-api-key: ${APP_API_KEY}" \
  -H 'accept: text/event-stream' \
  -H 'content-type: application/json' \
  -d '{
    "model": "<plan-allowed-model>",
    "messages": [{"role":"user","content":"Return a short acknowledgement."}],
    "stream": true
  }'
```

The wire format is OpenAI `chat.completion.chunk` SSE even when a non-OpenAI provider is selected.
Do not use the internal AI control port as consumer ingress.

## 8. Verify evidence and retention

For each test request, capture the correlation ID and review:

- selected route revision and provider/model profile;
- policy decisions and guardrail outcomes;
- token, rate, quota, and cost records;
- evaluation/provenance references when a route is promotion-gated;
- AI transparency headers when `AI_TRANSPARENCY_HEADER=on`;
- retention behavior for usage, traces, audit, and evaluation metadata.

Evidence is not a promise that raw prompts or outputs are retained. Payload capture is intentionally
bounded and can be disabled or redacted. See [analytics](../operations/analytics) and [logs](../operations/logs-alerts).

## 9. Suspend or retire

Use **Design → AI Systems → Status** for an explicit lifecycle transition:

- **Suspend** when a system needs an operational stop while preserving its evidence trail. Promotion
  and active traffic checks should reject the suspended status.
- **Return to review** when purpose, risk, provider, or evidence changed.
- **Retire** when the system must never be reactivated. Preserve the audit and evidence records.

Do not delete a system to simulate suspension. The registry's transition revision is part of the
review record.

## Failure modes

| Symptom | Likely boundary | Check |
| --- | --- | --- |
| `401` | App credential or bearer validation | Credential status, provider trust, and header mode. |
| `403` | Product/Plan or route authorization | Subscription status, tenant, and Plan snapshot. |
| Model not visible | Frozen Plan model catalog | Confirm exact model profile is allowed by the active Plan. |
| `AI_EVALUATION_REQUIRED` | Evidence absent/stale/mismatched | Re-run the suite for the exact route revision/model profile. |
| Provider `5xx`/timeout | Egress, provider health, or fallback | Provider profile, allowlist, circuit state, and retry policy. |
| System cannot activate | Prohibited risk or oversight failure | Correct risk/oversight through review; do not bypass the registry. |

## Next step

Read [AI policy controls](../policies/ai), then use [traces](../operations/traces) to correlate a
route decision with provider and cost evidence.
