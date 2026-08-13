---
title: Policy model and execution order
sidebar_position: 2
---

# Policy model and execution order

An attachment combines a policy type, configuration reference, stage, and scope. The same policy
definition can be reused by a Policy Set, while the attachment determines where it runs.

```mermaid
flowchart LR
  Request[Ingress request] --> CORS[CORS and IP boundary]
  CORS --> Auth[API key JWT OAuth2 Basic or mTLS]
  Auth --> Config[KVM/secret references]
  Config --> Limits[Size WAF bot threat validation]
  Limits --> Rate[Rate limit quota spike arrest]
  Rate --> Execute[Flow direct proxy or adapter]
  Execute --> Resilience[Retry and circuit breaker]
  Resilience --> Cache[Response cache store/lookup]
  Cache --> Mask[Response data masking]
  Mask --> Client[Consumer response]
  Auth -. deny .-> Deny[Fail closed with status and audit]
  Limits -. deny .-> Deny
  Rate -. deny .-> Deny
```

## Canonical stages

Use the current stage vocabulary in new bundles:

| Stage | Typical controls | Purpose |
| --- | --- | --- |
| `proxy.request` | CORS, IP, auth, size, WAF, threat, validation, rate/quota | Decide whether a request may enter the Flow. |
| `target.request` | target auth, outbound headers, circuit/retry context | Guard a backend call. |
| `target.response` | response validation, retry classification | Inspect or normalize an upstream response. |
| `proxy.response` | masking, cache store, response headers | Protect and shape the response. |
| `post.client` | audit/analytics hooks | Record completion evidence without changing authorization. |

Legacy stage names may be read for existing bundles but should be rewritten to canonical names when
saved. Do not mix stage vocabulary in a new Policy Set.

## Scope and inheritance

- **Bundle scope** provides defaults for every API in a bundle.
- **API scope** applies to one operation and can add or override attachment references according to
  the policy engine's merge rules.
- **Route/product scope** is owned by the AI or consumer governance surface, not a random API policy.
- **Fleet configuration** supplies secrets, identity providers, adapter instances, and runtime state;
  it does not silently disable a bundle policy.

## Policy Sets

A Policy Set is a named bundle-scoped collection of attachments. Use it for a baseline such as auth,
size, threat, and rate limits. Keep sensitive exceptions explicit at API scope and review the
effective chain in the revision before deployment.

```yaml
name: public-api-baseline
policies:
  - ref: policies/app-key.yaml
    type: auth.apikey
    stage: proxy.request
  - ref: policies/size.yaml
    type: security.sizelimit
    stage: proxy.request
  - ref: policies/rate.yaml
    type: rate.limit
    stage: proxy.request
```

## Fail-closed behavior

Malformed configuration, missing required secret/provider references, unsupported policy type, or
unavailable mandatory state should reject or prevent deployment. Do not turn a security policy into
`warn`/`log` solely to make a test pass. Validation policies may support explicit warn/log modes;
document that exception and its risk.

## Testing a chain

1. Test each policy in Studio with a known-good and known-bad input.
2. Create a revision and run deployment preflight.
3. Invoke through the tenant/fleet hostname with a real placeholder credential substituted locally.
4. Inspect correlation trace policy events and response status.
5. Repeat in cluster mode when stateful policies use Redis.

## Troubleshooting order

When a request is denied, start with the earliest stage shown in the trace. `401` generally means
identity; `403` means entitlement or policy authorization; `413`/`422` means size/contract; `429`
means rate/quota/spike; `503` can be circuit, dependency, or readiness. An absent trace can mean the
request was rejected before analytics or the retention window expired.

## Next step

Use the [policy catalog](catalog) to choose exact type keys, then read [authentication](authentication)
or [validation and threat protection](validation-threat) for practical chains.
