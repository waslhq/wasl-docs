---
title: API Gateway
sidebar_position: 2
---

# API Gateway

The API Gateway serves synchronous HTTP traffic on port `8090` and runs the Flow(JS) execution
pipeline. Use it for direct proxying, contract mocks, transformations, adapter calls, and composed
backend requests.

## Request path

1. Resolve tenant and fleet from the hostname or configured resolver.
2. Match the request to an API in a deployed bundle revision.
3. Run pre-flow policies.
4. Execute Flow(JS) with the request, response, target, adapter, and policy bindings.
5. Run post-flow policies and return the response.

## Minimal Flow

```javascript
const body = Object.keys(request.body || {}).length ? request.body : input || {};

response.status = 200;
response.setHeader('content-type', 'application/json; charset=utf-8');
response.json({
  method: request.method,
  path: request.path,
  query: request.queryParams,
  body
});
```

Outbound calls use the three-level target model:

```javascript
const profile = http.getJson('crm-target', {
  path: `/customers/${request.pathParams.id}`,
  query: {include: 'orders'},
  headers: {'x-correlation-id': flow.correlationId}
});

response.json({profile});
```

The Flow references a bundle target; the fleet supplies the target server URL and credentials. This
keeps code unchanged as a revision moves between fleets.

## Choose an API style

| Style | Use |
| --- | --- |
| Flow API | Mapping, orchestration, adapters, targets, or custom responses |
| Direct proxy | Zero-code pass-through to an HTTP backend |
| Mock API | Stable contract before the backend exists |
| Policy-wrapped API | Authentication, rate limits, validation, CORS, cache, or threat controls |

Create a revision, deploy it to an `api-gateway` fleet, publish it through a Product and Plan, and
call it with the App credential. Deployment is a database operation; it does not copy files into a
running gateway.

## Verify

```bash
curl -s http://localhost:8190/health/live
curl -s http://localhost:8190/health/ready

APP_API_KEY="<app-api-key-secret>"
curl -s "http://<tenant-slug>.<fleet-slug>.localhost:8090/<api-path>" \
  -H "x-api-key: ${APP_API_KEY}"
```

Port `8190` is an internal control surface. `/control/health` remains a compatibility alias for
readiness; new probes should use `/health/live` and `/health/ready`. Consumer traffic belongs on
the tenant/fleet hostname and must carry the App credential required by its Product and Plan.

## Next step

Follow [First governed request](../getting-started/first-request) for a complete local API path or
read [Flow bindings in the platform model](../concepts/platform-model).
