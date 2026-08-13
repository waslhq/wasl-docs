---
title: Policies
sidebar_position: 1
---

# Policies

Policies are reusable request/response controls attached to an API, bundle, event endpoint, AI
route, or other governed surface. The policy engine resolves attachment scope, canonical stage, and
tenant context before execution.

- [Policy model](model) — stages, attachment scope, order, policy sets, and fail-closed behavior.
- [Policy catalog](catalog) — all 24 built-in policy type keys checked against the current policy
  source, with fields, examples, failures, and related guides.
- [Authentication](authentication) — App keys, Basic, JWT, OAuth2, and mTLS.
- [Limits and resilience](limits-resilience) — rate limiting, quotas, spike arrest, circuit breaking,
  retries, and response cache.
- [Validation and threat protection](validation-threat) — CORS, IP, size, schema/OpenAPI, WAF,
  bot/reputation, structural threats, and masking.
- [AI policies](ai) — guardrail, PII, prompt, RAG, limits, cost, fallback, and evidence boundaries.

## Policy categories

| Category | Included type keys | Primary surface |
| --- | --- | --- |
| Authentication | `auth.apikey`, `auth.basic`, `auth.jwt`, `auth.oauth2`, `auth.mtls` | API, AI, MCP, Event |
| Rate limiting and quota | `rate.limit`, `rate.limit.fixed`, `rate.limit.sliding`, `quota` | API, AI, Event |
| Security and configuration | `cors`, `ip.filter`, `security.sizelimit`, `security.jsonschema`, `security.request-validation`, `config.kvm`, `security.waf`, `security.bot-detection`, `security.ip-reputation`, `security.threat-protection`, `security.data-masking` | API, Event, selected AI/MCP paths |
| Traffic management | `traffic.spike-arrest`, `traffic.circuitbreaker`, `traffic.response-cache` | API, AI, Event |
| AI governance | `ai.guardrail` | AI Gateway |

The source currently reports 24 built-ins. The catalog is intentionally generated/maintained from
the class names and service registrations, not from an unverified count in an older page.

## Attachment surfaces

- **Bundle/API:** policy files and Policy Sets are revision-scoped.
- **Event endpoint:** produce/consume policy decisions run before broker interaction.
- **AI route:** route plugins have an AI-specific order; see [AI policies](ai).
- **MCP:** identity, Product/Plan, grant, catalog, and egress decisions surround the protocol
  handler; do not assume every HTTP policy applies to served tools.

## Next step

Start with the [policy model](model), then select a type from the [catalog](catalog).
