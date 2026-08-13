---
title: Validation and threat protection
sidebar_position: 6
---

# Validation and threat protection

Validation establishes the contract. Threat controls limit malicious shape/content. CORS controls
browser access and is not authentication. WAF, bot, IP reputation, and structural protection reduce
risk but do not replace secure application design.

## Cross-origin and network boundaries

Configure `cors` only for known browser origins. Keep credentials disabled for wildcard origins. Add
`ip.filter` when an operator-owned network boundary is meaningful and configure trusted proxies so
forwarded headers cannot spoof the source IP.

```json
{
  "type": "cors",
  "allowedOrigins": ["https://app.example.invalid"],
  "allowedMethods": ["GET", "POST"],
  "allowedHeaders": ["content-type", "authorization"],
  "allowCredentials": false
}
```

## Size, schema, and OpenAPI validation

Apply `security.sizelimit` before Flow execution to cap body/header memory. Use JSON Schema for a
focused payload or `security.request-validation` for an OpenAPI operation. `reject` is safest for
new APIs; `warn`/`log` can support migrations but should have an owner and expiry.

```json
{
  "type": "security.jsonschema",
  "schemaRef": "resources/order.schema.json",
  "onValidationFailure": "reject"
}
```

Use [OpenAPI import](../build/openapi-import) to package a spec, then inspect generated `specRef` and
operation mapping.

## Structural and injection protection

`security.threat-protection` limits JSON depth/key/array count, XML node/attribute/text shape, and
SQLi/XSS scans. Set limits for the real payload contract and test valid nested data before enabling
strict blocking.

```json
{
  "type": "security.threat-protection",
  "config": {
    "jsonThreatProtection": {"enabled": true, "maxContainerDepth": 10, "maxArrayElementCount": 100},
    "sqlInjectionProtection": {"enabled": true, "scanBody": true, "scanQueryParams": true},
    "xssProtection": {"enabled": true, "scanBody": true, "scanQueryParams": true}
  }
}
```

## WAF, bot, and reputation

- `security.waf` scores lightweight OWASP-style signatures. Start with a low paranoia level and
  `log`/test mode when tuning; custom Java regex can create false positives.
- `security.bot-detection` uses behavior/signals. Shared NATs can look like one client; combine with
  App identity where possible.
- `security.ip-reputation` consumes an operator-approved feed. Feed fetch is an egress dependency;
  stale/empty feed behavior must be explicit.

These controls can reject `403` or delay/block traffic. They do not prove that a caller is human or
that an upstream is safe.

## Data masking

Use `security.data-masking` at response/log stages for fields such as emails, tokens, or card-like
values. Test nested arrays and request-side logs. Masking does not retract data already exported to
an external sink.

## Testing and troubleshooting

1. Build a fixture set of valid, boundary, malformed, oversized, and malicious examples.
2. Run each policy in Studio test mode and through the deployed gateway.
3. Capture response code, problem details, policy decision, and correlation trace.
4. Review false positives with the contract owner before lowering controls.

| Status | Meaning |
| --- | --- |
| `400` | Malformed request or structural threat |
| `403` | WAF/bot/IP policy block |
| `413` | Body size limit |
| `422` | JSON/OpenAPI contract violation |
| `431` | Header size limit |

## Security boundary

Treat request body, query, headers, and OpenAPI documents as untrusted. Do not trust a client-supplied
tenant header or forwarded IP without a trusted edge. Keep control ports private and route external
URL/JWKS/feed calls through SSRF/egress controls.

## Next step

Use the [policy model](model) to place protections before auth/Flow/target work, then read [egress controls](../security/egress).
