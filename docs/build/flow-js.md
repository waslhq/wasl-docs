---
title: Flow(JS)
sidebar_position: 3
---

# Flow(JS)

Flow(JS) is Wasl's JavaScript execution model over GraalJS. An HTTP API hands the request to a Flow;
the Flow can transform input, call a named target, invoke an adapter, apply retry/circuit/auth
blocks, and write a response. The same model can run as a Worker job with job-specific input.

## Mental model

```mermaid
flowchart LR
  Request[HTTP or Worker input] --> Bind[request input flow context]
  Bind --> Policies[Policy stages]
  Policies --> Script[Flow JS]
  Script --> Target[Named target server]
  Script --> Adapter[Adapter or connector]
  Script --> Blocks[Retry circuit auth blocks]
  Target --> Script
  Adapter --> Script
  Blocks --> Script
  Script --> Result[Response or job result]
```

The Flow source names logical targets and adapters. Runtime configuration supplies fleet-specific
URLs, credentials, and plugin instances. This separation allows a revision to move between fleets
without changing code.

## Request and response bindings

Common bindings include:

| Binding | Use |
| --- | --- |
| `input` | Parsed request/job input when available |
| `request.body` | Parsed request body |
| `request.method`, `request.path` | HTTP metadata |
| `request.queryParams` | Query values |
| `request.headers` | Request headers (treat as untrusted) |
| `request.pathParams` | Named path parameters |
| `response.status` | HTTP status or job result status |
| `response.setHeader(name, value)` | Response headers |
| `response.json(value)` | JSON response serialization |
| `flow` | Flow metadata, environment, correlation, and require helpers |
| `context` | Apigee-compatible variables for policy/Flow interoperability |

Keep responses explicit and set content types deliberately:

```javascript
const body = Object.keys(request.body || {}).length ? request.body : input || {};

response.status = 200;
response.setHeader('content-type', 'application/json; charset=utf-8');
response.json({received: body, correlationId: flow.correlationId});
```

## Target calls

Use the bundle target name, never a fleet URL embedded in source:

```javascript
const profile = http.get('crm-target', {
  path: `/customers/${request.pathParams?.id || 'example'}`,
  query: request.queryParams,
  headers: {'x-correlation-id': flow.correlationId}
});

if ((profile.status || 500) >= 400) {
  throw new Error(`crm target returned ${profile.status}`);
}

response.json({profile: profile.body});
```

The target server binding supplies URL and secret references. Private/loopback destinations remain
subject to egress policy; a target that resolves in Studio may still be rejected in a production
fleet.

## Adapter calls

Adapters are resolved by tenant, fleet/environment, plugin alias, and connection profile:

```javascript
const rows = adapters.query('sales-db', {
  sql: 'SELECT id, status FROM orders WHERE status = ?',
  params: ['OPEN']
});

const published = adapters.invoke('event-bus', {
  operation: 'produce',
  topic: 'orders.audit',
  payload: JSON.stringify({orderId: request.pathParams?.id})
});

response.json({rows, published});
```

Use the [adapter catalog](../plugins/adapters) for plugin-specific operation names. A Flow should
serialize payloads explicitly and avoid assuming a connector is production-qualified merely because
it appears in the marketplace.

## Blocks and errors

Use retry only for classified transient failures and keep the attempt budget bounded. Use a circuit
breaker to fail fast when a target is unhealthy. Authentication blocks should reference configured
identity providers or secret refs, not literal credentials.

```javascript
const result = blocks.retry('crm-read', {
  attempts: 3,
  backoffMs: 250
}, () => http.get('crm-target', {path: '/health'}));

if (!result || result.status >= 500) {
  throw new Error('retryable: crm did not return a usable response');
}
```

The Worker retry classifier is separate from a Flow's own retry block. A thrown error may become a
job retry, a DLQ record, or an HTTP `500` depending on the runtime and policy stage.

## Debugging

1. Use Studio's Flow test for input/binding mistakes.
2. Add a correlation ID to downstream calls and inspect the trace.
3. Log structured, redacted fields; never dump tokens, secrets, or full request bodies by default.
4. Confirm target/adapter resolution in the selected fleet.
5. Reproduce with a new revision and a non-production fleet before promotion.

Tracing may be minimal by default and payloads are bounded. See [traces](../operations/traces) for
debug headers, per-API tracing, and retention controls.

## Failure modes

| Error | Meaning | Fix |
| --- | --- | --- |
| `target not found in bundle` | Flow name has no bundle target | Add the target name and create a new revision. |
| `target server not found` | Fleet binding missing | Bind the target server to the deployed fleet. |
| `plugin not installed` | Adapter scope or alias mismatch | Install/configure the plugin for the tenant/fleet and test connection. |
| `Script timeout` | Flow exceeded execution ceiling | Bound loops/remote calls and review `FLOW_EXECUTION_TIMEOUT_MS`. |
| `413` | Request body exceeded gateway limit | Review `GATEWAY_MAX_BODY_BYTES` and policy size limits. |
| Downstream `5xx` | Backend or policy failure | Inspect circuit/target trace; do not retry non-idempotent writes blindly. |

## Security boundary

Flow source is not a secret store. Target, adapter, OAuth, and certificate material must resolve
through configured references. Egress, body-size, sandbox, and tenant controls still apply when a
Flow makes a call.

## Next step

Read [target servers](target-servers), then [policy model](../policies/model) to place protections
around the Flow.
