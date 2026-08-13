---
title: AI governance
sidebar_position: 1
---

# AI governance

Wasl's AI Gateway separates the model-provider call from the governance record around it. An AI
request is only useful when a reviewer can answer: what system was this for, which route and model
were used, who could call it, what controls ran, and what evidence supports the deployment?

```mermaid
flowchart LR
  Caller[Consumer App] -->|credential and OpenAI shaped request| Auth[Auth and tenant resolution]
  Auth --> Plan[Product Plan and frozen model catalog]
  Plan --> Route[AI route revision]
  Route --> Pre[Prompt RAG PII guardrail and limits]
  Pre --> Provider[Approved provider profile]
  Provider --> Post[PII post processing cache quota and cost]
  Post --> Response[Response plus correlation headers]
  Route -. evidence required .-> Eval[Evaluation suites and independent reviews]
  Eval -. system record .-> System[AI System registry]
  Response --> Audit[Audit trace retention and provenance]
```

## The objects

| Object | Purpose |
| --- | --- |
| **AI System** | The accountable business or technical system record: purpose/process, owners, risk tier, affected populations, data sensitivity, oversight mode, and decision impact. |
| **Provider profile** | An approved provider instance with provider type, base URL, region, credential reference, status, and governance mode. |
| **AI route** | The runtime policy bundle: one or more provider references, routing/fallback, guardrails, PII handling, limits, retries, circuit breaking, cache, and cost controls. |
| **Product** | The published set of routes visible to a portal audience. |
| **Plan** | The consumer contract: allowed models, token quota, rate limit, and cost cap. The plan is the public model catalog. |
| **Evaluation suite/run/review** | Evidence that a route revision and exact model profile met thresholds, with a metric set, dataset provenance, artifact digest, and independent approval. |

## Lifecycle

The registry applies an explicit, non-linear transition graph; status is not a one-way checklist.
`retired` is terminal and cannot be revived:

```mermaid
stateDiagram-v2
  [*] --> draft
  draft --> under_review
  draft --> retired
  under_review --> draft
  under_review --> approved
  under_review --> retired
  approved --> under_review
  approved --> active
  approved --> suspended
  approved --> retired
  active --> suspended
  active --> retired
  suspended --> active
  suspended --> approved
  suspended --> under_review
  suspended --> retired
  retired --> [*]
```

`draft` and `under_review` can move back for correction. An approved system can activate, be
suspended, return to review, or retire; a suspended system can be restored to approved/active or
sent back to review. Prohibited-risk systems are rejected from both `approved` and `active`, so
they cannot pass the promotion gate. High-risk records also require an allowed human-oversight
mode. Route revisions are immutable. Bind the route to its AI System, record evaluation evidence
for the exact route revision and `modelProfileKey`, then deploy to a development fleet before
promotion.

Deployment and promotion gates can reject missing, failed, stale, future-dated, expired, revoked,
or mismatched evidence with `AI_EVALUATION_REQUIRED`. Do not bypass the gate by copying a different
revision's report; the evidence chain is revision- and tenant-qualified.

## Oversight and evidence

Oversight captures the human or operational review mode for the system. Evaluation records must keep
the metric values and artifact digest without storing raw prompts, outputs, or samples in the evidence
row. Provenance identifies the dataset and artifact used for a run. Retention policies govern how
usage, trace, audit, and evidence records remain available; they do not turn the gateway into a
general data lake.

Keep these decisions separate:

- **Route controls** protect each request (auth, guardrail, PII, limits, retries, provider fallback).
- **System governance** describes purpose, owners, risk, oversight, and decision impact.
- **Evaluation evidence** supports promotion for a specific revision and model profile.
- **Retention and provenance** make the resulting record reviewable without retaining raw content by
  default.

## Request lifecycle

The data plane resolves the credential to an App and subscription, checks the frozen plan model
catalog and quota, then executes route plugins in a defined order. Streaming uses OpenAI
`chat.completion.chunk` SSE; non-OpenAI provider responses are translated before they leave the
gateway. Correlation, route, provider, fallback, and cost metadata is exposed in headers where
available.

## Next step

Follow the [AI Gateway guide](../gateways/ai) for the wire surface and [production safety](../operations/production)
for fail-closed controls, egress allowlists, and database requirements.
