---
title: Built-in policy catalog
sidebar_position: 3
---

# Built-in policy catalog

This is the source-backed catalog for the 24 policy keys registered by the `policies` module.
The configuration names below come from each policy's `configure()` implementation. A policy's
context attributes can be consumed by a gateway or another policy; a field named
`enforceProductPlan` therefore does not, by itself, prove that the policy performs entitlement
resolution. Product and Plan checks are described in [publish and consume](../publish/products-plans).

Each entry gives the usual execution phase, the surfaces where the policy is useful, a minimal
placeholder-only example, and the failure boundary to investigate. Provider records, secrets, and
fleet bindings are deliberately referenced rather than embedded in policy files.

## Authentication

### `auth.apikey`

- **Purpose:** Read a Portal-issued App key from a header or (when explicitly enabled) a query parameter. Static `apiKey`/`apiKeys` values and `usePortalValidation` are rejected.
- **Phase/surface:** `proxy.request`; attach to an HTTP surface whose gateway has Portal App-key integration enabled.
- **Essential fields:** `headerName` (`x-api-key`), `queryParamName` (`apikey`), `allowHeader` (`true`), `allowQueryParam` (`false`), and `realm` (`API`). These are the only fields consumed by this policy's configuration.
- **Minimal example:**

  ```json
  {"type":"auth.apikey","headerName":"x-api-key","allowHeader":true,"allowQueryParam":false,"realm":"Orders API"}
  ```

- **Common errors:** `apikey.provider_unavailable` (`503`) when the app-key backend is unavailable; missing or invalid values are `401`. The policy publishes resolved app context when the gateway has already validated the key. Product/Plan enforcement is a separate gateway concern, not a policy field.
- **Related guide:** [Authentication policies](authentication#api-key-and-basic-auth).

### `auth.basic`

- **Purpose:** Validate `Authorization: Basic` against active App credentials; hard-coded user/password values are not accepted.
- **Phase/surface:** `proxy.request`; API or another surface that supplies tenant-scoped App credentials.
- **Essential fields:** `mode` (`app_credentials`, the only accepted value), `headerName` (`authorization`), `realm` (`API`), and `enforceProductPlan` (`true`). The last value is copied into auth context for downstream entitlement handling; this class does not perform the subscription lookup.
- **Minimal example:**

  ```json
  {"type":"auth.basic","mode":"app_credentials","headerName":"authorization","realm":"Orders API","enforceProductPlan":true}
  ```

- **Common errors:** missing/malformed credentials or an inactive credential are `401`; missing tenant context is `500`; credential-store failure is `503`. A `403` can be produced later by a gateway entitlement check.
- **Related guide:** [Authentication policies](authentication#api-key-and-basic-auth).

### `auth.jwt`

- **Purpose:** Validate a JWT with a tenant-scoped Identity Provider. Static `secretKey` and `secretRef` fields are rejected.
- **Phase/surface:** `proxy.request`; API, AI, MCP, or another runtime that resolves the same tenant provider.
- **Essential fields:** `providerRef` (required; `wasl-internal` is selected only with `usePortalKeys:true`), `mode` (`provider`), `headerName` (`authorization`), `tokenPrefix` (the string `Bearer` followed by one space), `verifyExpiration` (`true`), optional `audience`, `appIdClaim` (`app_id`), and `enforceProductPlan` (`true`). `issuer`, `jwksUri`, `allowedAlgs`, claim mappings, and clock skew come from the provider record.
- **Minimal example:**

  ```json
  {"type":"auth.jwt","providerRef":"<tenant-provider-key>","verifyExpiration":true,"appIdClaim":"app_id"}
  ```

- **Common errors:** missing/wrong prefix or an invalid token is `401`; when product-plan binding is requested but no app identity can be resolved, the policy returns `403` (`jwt.app_binding_required`). Missing provider configuration fails closed during policy setup.
- **Related guide:** [Identity providers](../security/identity-providers).

### `auth.oauth2`

- **Purpose:** Validate bearer tokens with a tenant-scoped provider in `internal`, `jwks`, `introspection`, or `hybrid` mode. Endpoints and provider credentials are not placed in the policy document.
- **Phase/surface:** `proxy.request`; API, AI, MCP, or Event where OAuth is configured.
- **Essential fields:** `providerRef` (required unless `usePortalKeys:true`), `headerName` (`authorization`), `tokenPrefix` (the string `Bearer` followed by one space), `requiredScopes` (alias `requiredScope`), `scopeMatchMode` (`all`/`any`), `audienceMode` (`none`/`provider_default`/`explicit`), `explicitAudiences` when explicit, `requireBearerToken` (`true`), `allowAnonymous` (`false`), `cacheTokens` (`true`), `cacheTimeoutSeconds` (alias `cacheExpiry`), `onAuthFailure` (`deny`/`custom_response`), `usePortalKeys`, and `enforceProductPlan` (`true`).
- **Minimal example:**

  ```json
  {"type":"auth.oauth2","providerRef":"<tenant-provider-key>","requiredScopes":["orders:read"],"scopeMatchMode":"all","audienceMode":"provider_default"}
  ```

- **Common errors:** missing/malformed/expired or inactive tokens are `401`; insufficient scope or a denied audience is `403`; provider validation/configuration failures are surfaced as an auth failure (often `503` when the provider is unavailable). `allowAnonymous:true` is an intentional pass-through, not authentication.
- **Related guide:** [Authentication policies](authentication#jwt-and-oauth2) and [identity providers](../security/identity-providers).

### `auth.mtls`

- **Purpose:** Validate a client X.509 certificate from the TLS handshake or a certificate header explicitly trusted from a terminating proxy.
- **Phase/surface:** `proxy.request`; direct mTLS ingress or a proxy-terminated HTTP surface.
- **Essential fields:** `requireClientCert` (`true`), `validateExpiration` (`true`), `enableRevocationCheck` (`false`, reserved/not enforced), `certificateHeader` (`x-client-cert`), `trustProxyHeader` (`false`), `trustedCertificates`, `trustedCertificateRefs`, `allowedSubjects`, `allowedIssuers`, `appBindingMode` (`none`, `subject_dn`, `san_dns`, `san_uri`, `thumbprint_sha256`), and `enforceProductPlan` (`true`). At least one trust/subject/issuer criterion is required when a certificate is required.
- **Minimal example:**

  ```json
  {"type":"auth.mtls","requireClientCert":true,"validateExpiration":true,"trustedCertificateRefs":["<certificate-registry-ref>"],"appBindingMode":"subject_dn"}
  ```

- **Common errors:** missing required certificate is `401`; an untrusted certificate, failed app binding, or a missing binding identity is `403`; certificate-registry/app-binding lookup failure is `503`. Do not enable `trustProxyHeader` unless the edge strips caller-supplied copies and sets the header after TLS verification.
- **Related guide:** [mTLS and certificates](../security/mtls-certificates).

## Rate limiting and quota

### `rate.limit`

- **Purpose:** Token-bucket limiting with continuous refill.
- **Phase/surface:** `proxy.request`; API, AI, Event, or another request surface; Redis is shared when available.
- **Essential fields:** `maxRequests` (`100`), `timeWindowSeconds` (`60`), `keyStrategy` (`ip`/`user`/`header`/`query`/`global`), `keyName` for `header`/`query`, and `identifier` for `global`.
- **Minimal example:** `{"type":"rate.limit","maxRequests":60,"timeWindowSeconds":60,"keyStrategy":"user"}`
- **Common errors:** `RATE_LIMIT_EXCEEDED` (`429`); Redis errors use node-local state unless `WASL_RATELIMIT_FAIL_CLOSED=true`, in which case the policy returns `RATE_LIMITER_UNAVAILABLE` (`503`).
- **Related guide:** [Limits and resilience](limits-resilience#choose-the-control).

### `rate.limit.fixed`

- **Purpose:** Count requests in fixed windows.
- **Phase/surface:** `proxy.request`; API, AI, Event, or another request surface.
- **Essential fields:** `maxRequests` (`100`), `timeWindowSeconds` (`60`), `keyStrategy` (`ip`), optional `keyName`, and `identifier` (`default`).
- **Minimal example:** `{"type":"rate.limit.fixed","maxRequests":100,"timeWindowSeconds":60,"keyStrategy":"ip"}`
- **Common errors:** `429` at the fixed-window boundary; an unknown key strategy is a policy configuration error. Redis failures may fall back to memory or return `503` when fail-closed is enabled.
- **Related guide:** [Limits and resilience](limits-resilience#choose-the-control).

### `rate.limit.sliding`

- **Purpose:** Count requests in a rolling window using request timestamps.
- **Phase/surface:** `proxy.request`; API, AI, Event, or another request surface.
- **Essential fields:** `maxRequests` (`100`), `timeWindowSeconds` (`60`), `keyStrategy` (`ip`), optional `keyName`, and `identifier` (`default`).
- **Minimal example:** `{"type":"rate.limit.sliding","maxRequests":30,"timeWindowSeconds":10,"keyStrategy":"user"}`
- **Common errors:** `RATE_LIMIT_EXCEEDED` (`429`) until timestamps leave the window; Redis failure falls back to node-local state unless fail-closed is enabled (`503`).
- **Related guide:** [Limits and resilience](limits-resilience#choose-the-control).

### `quota`

- **Purpose:** Count cumulative usage over a daily, weekly, or monthly period, with optional overage.
- **Phase/surface:** `proxy.request`; API, AI, Event, or another request surface.
- **Essential fields:** `maxQuota` (`1000`), `quotaPeriod` (`daily`), `keyStrategy` (`user`), optional `keyName`/`identifier`, `allowOverage` (`false`), and `overageMultiplier` (`2.0`, must be greater than 1).
- **Minimal example:** `{"type":"quota","maxQuota":1000,"quotaPeriod":"daily","keyStrategy":"user","allowOverage":false}`
- **Common errors:** `QUOTA_EXCEEDED` (`429`); Redis failure returns `QUOTA_BACKEND_UNAVAILABLE` (`503`) only when fail-closed is enabled, otherwise usage is node-local. Overage requests succeed with a cost multiplier when enabled.
- **Related guide:** [Limits and resilience](limits-resilience#choose-the-control).

## Security and configuration

### `cors`

- **Purpose:** Add CORS response headers and validate browser preflight requests.
- **Phase/surface:** `proxy.request` and `proxy.response`; HTTP API or Event browser clients.
- **Essential fields:** `allowedOrigins` (empty means no origin is allowed; `*` is supported), `allowedMethods` (defaults to `GET,POST,PUT,DELETE,HEAD,OPTIONS,PATCH`), `allowedHeaders` (defaults to `content-type,authorization,x-requested-with,accept,origin`), optional `exposedHeaders`, `allowCredentials` (`false`), and `maxAge` (`86400`). Credentials cannot be combined with wildcard origins.
- **Minimal example:** `{"type":"cors","allowedOrigins":["https://app.example.invalid"],"allowedMethods":["GET","POST"],"allowCredentials":false}`
- **Common errors:** preflight origin/header denial is `403` (`CORS_ORIGIN_NOT_ALLOWED`/`CORS_HEADERS_NOT_ALLOWED`); method denial is `405` (`CORS_METHOD_NOT_ALLOWED`). CORS is not authentication.
- **Related guide:** [Validation and threat protection](validation-threat#cross-origin-and-network-boundaries).

### `ip.filter`

- **Purpose:** Whitelist or blacklist client IPs and CIDRs, optionally using trusted forwarding headers.
- **Phase/surface:** `proxy.request`; API/Event ingress or another HTTP surface.
- **Essential fields:** `filterType` (`whitelist` or `blacklist`), `allowedIps` for whitelist, `deniedIps` for blacklist, `defaultAction` (`deny`, parsed for compatibility), and `trustProxyHeaders` (`true`). The runtime decision is driven by `filterType` and its list; `defaultAction` does not override a populated list.
- **Minimal example:** `{"type":"ip.filter","filterType":"whitelist","defaultAction":"deny","allowedIps":["203.0.113.0/24"],"trustProxyHeaders":true}`
- **Common errors:** an empty list for the selected mode is a configuration error; denied addresses return `IP_ACCESS_DENIED` (`403`). Only trust `X-Forwarded-For`/`X-Real-IP` when the edge removes untrusted copies.
- **Related guide:** [Validation and threat protection](validation-threat#cross-origin-and-network-boundaries).

### `security.sizelimit`

- **Purpose:** Reject oversized request bodies or total headers before Flow execution.
- **Phase/surface:** `proxy.request`; POST/PUT/PATCH API, Event, or AI ingress.
- **Essential fields:** `maxRequestSizeBytes` (`10485760`), `maxHeaderSizeBytes` (`8192`), and `enforceContentLength` (`true`).
- **Minimal example:** `{"type":"security.sizelimit","maxRequestSizeBytes":1048576,"maxHeaderSizeBytes":4096,"enforceContentLength":true}`
- **Common errors:** oversized body/content length is `PAYLOAD_TOO_LARGE` (`413`); oversized headers are `HEADERS_TOO_LARGE` (`431`); malformed `Content-Length` is `INVALID_CONTENT_LENGTH` (`400`).
- **Related guide:** [Validation and threat protection](validation-threat#size-schema-and-openapi-validation).

### `security.jsonschema`

- **Purpose:** Validate a request body against a JSON Schema subset (draft-07-style checks).
- **Phase/surface:** `proxy.request`; JSON API/Event payloads.
- **Essential fields:** `mode` (`request` only), exactly one of `schema` (object or JSON string) and `schemaFile` (resolved from policy directory), `rejectOnFailure` (`true`), `allowEmpty` (`false`), `maxPayloadBytes` (`262144`), and `errorStatus` (`400`).
- **Minimal example:**

  ```json
  {"type":"security.jsonschema","mode":"request","schema":{"type":"object","required":["id"],"properties":{"id":{"type":"string"}}},"rejectOnFailure":true,"allowEmpty":false,"maxPayloadBytes":262144,"errorStatus":400}
  ```

- **Common errors:** missing/invalid schema fails policy setup; an empty, unparsable, oversized, or non-conforming body returns `JSON_SCHEMA_INVALID` with the configured status (default `400`). With `rejectOnFailure:false`, the request passes with `jsonschema.valid=false` context.
- **Related guide:** [Validation and threat protection](validation-threat#size-schema-and-openapi-validation).

### `security.request-validation`

- **Purpose:** Validate query parameters, headers, and body against an OpenAPI document selected for the operation.
- **Phase/surface:** `proxy.request`; imported/API bundle operations.
- **Essential fields:** `inlineSpec` or `specRef` (one required; inline wins), `validateQueryParams` (`true`), `validateHeaders` (`true`), `validateBody` (`true`), `onValidationFailure` (`reject`, `warn`, or `log`), and `failureStatus` (`422`).
- **Minimal example:** `{"type":"security.request-validation","specRef":"resources/openapi.yaml","validateQueryParams":true,"validateHeaders":true,"validateBody":true,"onValidationFailure":"reject","failureStatus":422}`
- **Common errors:** missing/unparseable spec fails setup; unmatched operation passes with context warning; rejected violations return RFC 7807 `REQUEST_VALIDATION_FAILED` (default `422`).
- **Related guide:** [OpenAPI import](../build/openapi-import).

### `config.kvm`

- **Purpose:** Resolve tenant/fleet-scoped secret references and inject values into flow context.
- **Phase/surface:** `proxy.request` or a target stage; API/Flow execution.
- **Essential fields:** required string `mappings` (newline-separated `keyRef=contextKey` or `keyRef:contextKey`), `attributePrefix` (`kvm.`), and `required` (`true`). Values are resolved by the secret provider; they are not policy literals.
- **Minimal example:**

  ```json
  {"type":"config.kvm","mappings":"orders.base-url=baseUrl\norders.timeout-ms=timeoutMs","attributePrefix":"kvm.","required":true}
  ```

- **Common errors:** blank mappings fail setup; missing tenant context is `kvm.invalid_config` (`500`); a missing required secret is `kvm.secret_not_found` (`500`); provider failure is `kvm.provider_unavailable` (`503`).
- **Related guide:** [Secrets and rotation](../security/secrets).

### `security.threat-protection`

- **Purpose:** Detect structural JSON/XML bombs and SQL-injection/XSS signatures before Flow execution.
- **Phase/surface:** `proxy.request`; API/Event payloads and any route that opts into the policy.
- **Essential fields:** nested `jsonThreatProtection` (`enabled`, `maxContainerDepth`, `maxObjectKeyCount`, `maxObjectEntryNameLength`, `maxObjectEntryValueLength`, `maxArrayElementCount`), `xmlThreatProtection` (`enabled`, `maxNodeDepth`, `maxAttributeCount`, `maxAttributeNameLength`, `maxTextNodeLength`, `maxChildCount`), `sqlInjectionProtection` (`enabled`, `scanBody`, `scanQueryParams`, `scanHeaders`), and `xssProtection` (`enabled`, `scanBody`, `scanQueryParams`). All sections default enabled with limits 10/50/128/4096/100 for JSON and 10/20/128/8192/100 for XML; SQL body/query are enabled, header scanning disabled; XSS body/query are enabled.
- **Minimal example:**

  ```json
  {"type":"security.threat-protection","jsonThreatProtection":{"enabled":true,"maxContainerDepth":10,"maxObjectKeyCount":50,"maxObjectEntryNameLength":128,"maxObjectEntryValueLength":4096,"maxArrayElementCount":100},"sqlInjectionProtection":{"enabled":true,"scanBody":true,"scanQueryParams":true,"scanHeaders":false},"xssProtection":{"enabled":true,"scanBody":true,"scanQueryParams":true}}
  ```

- **Common errors:** structural violations return `JSON_THREAT_DETECTED` or `XML_THREAT_DETECTED` (`400`); SQLi/XSS matches return `SQL_INJECTION_DETECTED` or `XSS_DETECTED` (`400`). These are signatures, not a guarantee of complete attack detection.
- **Related guide:** [Validation and threat protection](validation-threat#structural-and-injection-protection).

### `security.data-masking`

- **Purpose:** Mask configured patterns in request/response bodies and mark log/trace data for suppression.
- **Phase/surface:** request/response body hooks and observability; API, Event, and AI evidence where attached.
- **Essential fields:** `rules` (each requires `pattern`; optional `name`, `replacement` default `[REDACTED]`), `applyTo` (defaults `request.body` and `response.body`), optional `jsonPaths`, `maskInLogs` (`true`), and `maskInTraces` (`true`). Built-in patterns include `builtin:creditCard`, `builtin:ssn`, `builtin:email`, `builtin:phone`, `builtin:ipv4`, `builtin:jwt`, and `builtin:bearerToken`; replacements support `{last4}`, `{first2}`, and `{length}`.
- **Minimal example:** `{"type":"security.data-masking","rules":[{"name":"email","pattern":"builtin:email","replacement":"[EMAIL]"}],"applyTo":["request.body","response.body"],"jsonPaths":["$.customer.email"],"maskInLogs":true,"maskInTraces":true}`
- **Common errors:** an invalid regex or missing pattern fails setup; a wrong `jsonPaths` selector can leave data unmasked. Masking is not retroactive for data already exported.
- **Related guide:** [Security baseline](../security) and [logs and alerts](../operations/logs-alerts).

### `security.waf`

- **Purpose:** Score request path, query, optional headers/body against the built-in OWASP-CRS-lite signatures and optional custom regex rules.
- **Phase/surface:** `proxy.request`; API/Event ingress or another HTTP surface.
- **Essential fields:** `ruleset` (`owasp-crs-lite`; `rulesets` is a compatibility alias), `paranoia` (clamped 1–4, default `1`), `onMatch` (`block`, `log`, or `tag`; unknown values normalize to `block`), `inspectPath`/`inspectQueryParams`/`inspectBody` (`true`), `inspectHeaders` (`false`), `scoreThreshold` (default `6` at paranoia 1, `5` at 2, `4` at 3, `3` at 4), and `customRules`.
- **Minimal example:** `{"type":"security.waf","ruleset":"owasp-crs-lite","paranoia":1,"onMatch":"block","inspectQueryParams":true,"inspectBody":true}`
- **Common errors:** blocked matches return `WAF_RULE_MATCHED` (`403`); `log` and `tag` record the decision and allow the request. Authorization and Cookie headers are skipped when header inspection is enabled.
- **Related guide:** [Validation and threat protection](validation-threat#waf-bot-and-reputation).

### `security.bot-detection`

- **Purpose:** Score user-agent and burst signals, then log, tag, delay, or block suspicious clients.
- **Phase/surface:** `proxy.request`; API/Event ingress or another HTTP surface.
- **Essential fields:** optional nested `botDetection` object; `checkUserAgent` (`true`), `checkBehavior` (`true`), `challengeMode` (`log`, `block`, `delay`, or `tag`; default `log`), `allowList`, `denyList`, `scoreThreshold` (`5`), `windowSeconds` (`60`), `burstThreshold` (`30`), `delayMs` (`0`, clamped to 200), and `requireCommonBrowserHeaders` (`false`).
- **Minimal example:** `{"type":"security.bot-detection","checkUserAgent":true,"checkBehavior":true,"challengeMode":"log","scoreThreshold":5,"windowSeconds":60,"burstThreshold":30}`
- **Common errors:** `BOT_DETECTED` (`403`) only in `block` mode; `delay` sleeps up to 200 ms; unknown challenge modes normalize to `log`. Behavior counters use Redis when available and otherwise are node-local.
- **Related guide:** [Validation and threat protection](validation-threat#waf-bot-and-reputation).

### `security.ip-reputation`

- **Purpose:** Check client IPs against operator-provided newline-delimited IP/CIDR feeds.
- **Phase/surface:** `proxy.request`; API/Event ingress or another HTTP surface.
- **Essential fields:** non-empty `feedUrls` (list or comma-separated string), `cacheTtlSeconds` (`3600`), `refreshIntervalSeconds` (defaults to cache TTL), `onMatch` (`block`/`log`, default `block`), `fallback` (`allow`/`block`, default `allow`), and `trustProxyHeaders` (`true`).
- **Minimal example:** `{"type":"security.ip-reputation","feedUrls":["https://feeds.example.invalid/blocked.txt"],"cacheTtlSeconds":3600,"refreshIntervalSeconds":3600,"onMatch":"block","fallback":"allow","trustProxyHeaders":true}`
- **Common errors:** an empty feed with `fallback:block` returns `IPREP_FEED_UNAVAILABLE` (`503`); a matched address in block mode returns `IPREP_BLOCKED` (`403`); feed fetching is an operator egress dependency.
- **Related guide:** [Validation and threat protection](validation-threat#waf-bot-and-reputation).

## Traffic management

### `traffic.spike-arrest`

- **Purpose:** Space requests with a GCRA schedule rather than counting a window.
- **Phase/surface:** `proxy.request`; API/Event/AI ingress or another HTTP surface.
- **Essential fields:** `rate` (`100ps`; also `/s`, `pm`/`/m`, `ph`/`/h`, or a bare numeric rate), `buffer` (`0`), `keyStrategy` (`global`), `keyName` for header/query keys, and `identifier` (`default`).
- **Minimal example:** `{"type":"traffic.spike-arrest","rate":"50ps","buffer":5,"keyStrategy":"ip"}`
- **Common errors:** `SPIKE_ARREST_EXCEEDED` (`429`) includes `Retry-After`; missing key names or an unknown key strategy fails policy setup. Redis is shared when available; memory state is node-local.
- **Related guide:** [Limits and resilience](limits-resilience#retry-and-circuit-example).

### `traffic.circuitbreaker`

- **Purpose:** Fail fast after consecutive target failures and probe recovery after a cool-down.
- **Phase/surface:** target request/response around backend calls; API/Flow and adapter calls.
- **Essential fields:** `failureThreshold` (`5`), `timeoutMs` (`10000`), `recoveryTimeMs` (`30000`), and optional `fallbackResponse.statusCode` (`503`) / `fallbackResponse.body` (`{"error":"Service temporarily unavailable"}`).
- **Minimal example:** `{"type":"traffic.circuitbreaker","failureThreshold":3,"timeoutMs":5000,"recoveryTimeMs":60000,"fallbackResponse":{"statusCode":503,"body":"{\"error\":\"temporarily unavailable\"}"}}`
- **Common errors:** an open circuit returns `CIRCUIT_BREAKER_OPEN` with the configured fallback status; non-positive timing/threshold values fail setup. Redis state is shared when available; a memory fallback is per JVM.
- **Related guide:** [Limits and resilience](limits-resilience#retry-and-circuit-example).

### `traffic.response-cache`

- **Purpose:** Perform a pre-flow lookup and store successful responses after execution.
- **Phase/surface:** pre-flow and post-response hooks; HTTP API or another cacheable route.
- **Essential fields:** `ttlSeconds` (`300`), `scope` (`tenant`, `environment`, or `global`; default `tenant`), `backend` (`auto`, `redis`, or `memory`; default `auto`), `cacheAuthenticated` (`false`), `maxBodyBytes` (`1048576`), `cacheMethods` (`GET`, `HEAD`), and `varyBy` entries using `header.<name>`, `query.<name>`, `body`, `path`, or `method` (default empty).
- **Minimal example:** `{"type":"traffic.response-cache","ttlSeconds":60,"scope":"tenant","backend":"auto","cacheAuthenticated":false,"cacheMethods":["GET"],"varyBy":["header.accept-language"]}`
- **Common errors:** invalid scope/backend or unsupported `varyBy` fails setup; authenticated requests are skipped unless explicitly enabled. Only successful non-204 responses within `maxBodyBytes` are stored, and memory state is per node.
- **Related guide:** [Limits and resilience](limits-resilience#retry-and-circuit-example).

## AI governance

### `ai.guardrail`

- **Purpose:** Run prompt-injection, secret-detection, JSON-output, and optional enterprise-category stages through the AI guardrail pipeline.
- **Phase/surface:** AI Gateway route pre-request by default; set `ai.guardrail.stage=post` for response checks. An explicit `stages` list replaces legacy toggle-driven checks.
- **Essential fields:** `mode` (`report` or `enforce`, default `report`), `blockPromptInjection` (`true`), `blockSecrets` (`true`), `redact` (`true`), `requireJsonOutput` (`false`), `blockedPatterns`, `requiredTopLevelFields`, and optional ordered `stages`/`categories` entries with stage-specific `mode`, `failOpen`, and `timeoutMs`. `blockPii` is intentionally ignored; use the separate PII sanitization plugin.
- **Minimal example:** `{"type":"ai.guardrail","mode":"report","blockPromptInjection":true,"blockSecrets":true,"redact":true,"requireJsonOutput":false,"blockedPatterns":["<operator-approved-pattern>"],"requiredTopLevelFields":["result"]}`
- **Common errors:** an invalid explicit pipeline fails setup; an enforced finding returns `AI_GUARDRAIL_BLOCKED` (`400`); report mode returns structured findings and allows the request. Findings are evidence from configured checks, not a guarantee of complete safety detection.
- **Related guide:** [AI policies](ai) and [AI governance](../governance/ai-governance).

## How to verify a catalog entry

1. Confirm the type key in [the policy model](model) and attach a minimum configuration to a non-production revision.
2. Test success, missing configuration, malformed input, and dependency outage for the entry's documented boundary.
3. Inspect status, context/audit evidence, and trace stage in Studio; do not paste secret values into a policy file.
4. Re-run Redis-backed entries with `GATEWAY_CLUSTER_MODE=true` and an intentionally unavailable Redis dependency to observe the documented degradation path.

## Next step

Use [policy model](model) to choose attachment scope, then follow the practical guide for [authentication](authentication), [limits](limits-resilience), [validation](validation-threat), or [AI](ai).
