---
title: Build and publish an HTTP API
sidebar_position: 2
---

# Build and publish an HTTP API

This tutorial connects the full API path: tenant and fleet routing, a target server, a bundle and
Flow, request policies, an immutable revision, fleet deployment, Product/Plan publication, an App
credential, invocation, trace inspection, and rollback.

```mermaid
flowchart LR
  Tenant[Tenant session] --> Fleet[Named API fleet]
  Fleet --> Target[Target server binding]
  Target --> Bundle[Bundle and API]
  Bundle --> Flow[Flow JS and policies]
  Flow --> Revision[Immutable revision]
  Revision --> Deploy[Preflight and deploy]
  Deploy --> Publish[Product and Plan]
  Publish --> App[App subscription and credential]
  App --> Invoke[Governed request]
  Invoke --> Observe[Correlation trace and analytics]
  Observe --> Decision{Keep revision?}
  Decision -->|yes| Observe
  Decision -->|no| Rollback[Rollback to known revision]
  Rollback --> Deploy
```

The API data plane does not infer entitlement from a hostname alone. A request must resolve a
tenant, an API/fleet deployment, and the App credential and subscription expected by the attached
policies.

## Before you begin

- Complete [prerequisites](../getting-started/prerequisites) and start Studio plus the API Gateway.
- Create or select a tenant and a fleet with an `api-gateway` runtime.
- Decide where the upstream URL and its secret reference belong. The bundle names a target; the
  fleet supplies the target server binding and environment-specific secret.
- Have a placeholder App key available after the Product and Plan steps. Do not put it in a bundle.

```bash
DOCS_TENANT="<tenant-slug>"
DOCS_FLEET="<fleet-slug>"
API_BASE_URL="http://${DOCS_TENANT}.${DOCS_FLEET}.localhost:8090"
APP_API_KEY="<portal-issued-app-api-key>"
test -n "${APP_API_KEY}" && test "${APP_API_KEY}" != "<portal-issued-app-api-key>" \
  || { echo "Set APP_API_KEY in the local shell before invoking" >&2; exit 1; }
```

## 1. Create the target server and bundle target

In Studio:

1. Open the target fleet in **Operate → Runtimes**, use its **Target Servers** tab, and create a
   target server for that fleet. Give it a stable name such as `orders-backend` and an HTTPS URL
   owned by your environment.
2. Store upstream authentication in a secret reference. Do not paste a password, API key, or bearer
   token into the target URL or Flow source.
3. Run the target connection/health check. A successful check proves reachability and configured
   credentials only; it does not prove that a deployed API will authorize a consumer.
4. Open **Bundles**, create `orders-api`, and add a bundle target named `orders-target` that points
   to the target server.

The three-level resolution is **Flow target name → bundle target → fleet target server**. Promotion
changes the fleet binding, not the Flow source. See [target servers](../build/target-servers) for
TLS, health, and common binding errors.

## 2. Add the API and Flow

Create an API operation, for example `GET /orders/{id}`, and attach a Flow. A minimal Flow can
return deterministic test data while you prove the control path:

```javascript
const id = request.pathParams?.id || 'example';

response.status = 200;
response.setHeader('content-type', 'application/json; charset=utf-8');
response.json({id, status: 'accepted', source: 'flow'});
```

To call the backend through the target hierarchy, keep the target name in the Flow:

```javascript
const result = http.get('orders-target', {
  path: `/orders/${request.pathParams?.id || 'example'}`,
  query: request.queryParams
});

response.status = result.status || 200;
response.json({upstream: result.body});
```

Use the [Flow(JS) guide](../build/flow-js) for request/response bindings, adapters, error handling,
and debugging. Keep the tutorial Flow deterministic until the deployment path works.

## 3. Attach policies and choose their stage

Open the API's **Policies** view. For a public consumer API, a safe baseline is:

1. `cors` only when a browser origin must call the API.
2. `auth.apikey` (or a JWT/OAuth2/mTLS policy) at `proxy.request`.
3. `security.sizelimit` and `security.threat-protection` before Flow execution.
4. Request validation (`security.openapi-validation` or `security.jsonschema`) when a contract exists.
5. A rate policy and quota at the request stage.
6. `traffic.circuitbreaker` around the backend call and `traffic.response-cache` only for safe,
   intentionally cacheable responses.

For a reusable baseline, create a **Policy Set** at bundle scope and attach it to the API. The
effective order is controlled by canonical stages; a policy's list order is not a substitute for
understanding its phase. Read [policy model](../policies/model) and the [policy catalog](../policies/catalog)
before changing defaults.

## 4. Create and verify a revision

1. Save the bundle and Flow changes.
2. Create a revision from the bundle editor. The revision is immutable after creation.
3. In **Revisions**, inspect the generated API, Flow, target, policy, and resource files.
4. Use the Studio Flow/API test only for design-time checks; it does not replace a deployed data-plane
   request.
5. Run deployment preflight for the target fleet. Resolve missing targets, invalid policy fields,
   and unsupported runtime types before deployment.

```bash
STUDIO_BASE_URL="http://localhost:9090"
curl -sS "${STUDIO_BASE_URL}/health/live"
curl -sS "${STUDIO_BASE_URL}/health/ready"
```

## 5. Deploy to the fleet

In Studio **Deployments**:

1. Choose `orders-api`, the revision number, and `DOCS_FLEET`.
2. Run **Preflight** and save the result with the change record.
3. Deploy. Deployment writes the intent row; the runtime projection reconciles desired state for
   the fleet. It is not file copying into a running JVM.
4. Check the fleet deployment row and the runtime heartbeat before invoking the API.

The public operation is `api-gateway`; `gateway` is a deprecated read-only alias. See
[deployments](../build/deployments) for promote, history, rollback, and undeploy.

## 6. Publish through Product and Plan

In **Publish → Products**:

1. Create or select a Product containing the API bundle and operation.
2. Create a Plan with the request rate, quota, and any product model/surface selectors that apply.
3. Set the Product Status to **Active** after reviewing the publication and active Plan. A plan
   snapshot is captured when the App subscribes; later edits do not silently rewrite that
   subscription.
4. Create a consumer App and subscribe it to the Plan. Choose the credential mode required by the
   API policy.
5. Copy the credential once into a secure local shell. The API key value is not documentation.

Operator publication and consumer onboarding are separate workflows. The [Portal guide](../publish/portal)
shows what the consumer sees; [entitlements](../publish/entitlements) explains the resolution chain.

## 7. Invoke the governed request

Use the tenant/fleet hostname, not an internal control port:

```bash
curl -sS "${API_BASE_URL}/orders/example" \
  -H "x-api-key: ${APP_API_KEY}" \
  -H 'accept: application/json'
```

Expected outcomes are intentionally modest: a successful status and the Flow/backend body prove
the route and credential path. They do not prove an SLA, production readiness, or a safe upstream.

## 8. Inspect trace and analytics evidence

Capture the response `x-correlation-id` (or the correlation value shown by the gateway). In an
authenticated Studio session, open **Telemetry → Trace** and search for that ID. The trace should
show request start, policy decisions, Flow execution, target call, and request completion according
to the enabled tracing mode. Minimal tracing may omit payload details by design. Studio management
routes use the session cookie established by the Studio login/tenant-selection flow; a generic bearer
or gateway App key is not a substitute.

Use [traces](../operations/traces) and [analytics](../operations/analytics) for retention,
truncation, and cross-tenant troubleshooting.

## 9. Roll back safely

If the new revision fails a verification or introduces a regression:

1. Stop consumer testing or narrow the Product/Plan access while triaging.
2. In **Deployments → History**, identify the last known-good revision for the same fleet.
3. Run rollback preflight, then roll back that revision to the fleet.
4. Re-run the authenticated request and inspect a fresh correlation trace.
5. Keep the failed revision for evidence; do not delete it to hide the incident.

Rollback changes the fleet's deployment intent. It does not erase audit rows or rewrite an immutable
revision.

## Failure modes

| Symptom | Likely boundary | Check |
| --- | --- | --- |
| `404` from the data plane | Hostname, fleet deployment, or API path | Confirm tenant/fleet hostname, published operation, and active deployment. |
| `401` | Missing/invalid credential or auth policy | Check `x-api-key` spelling, key status, and credential mode. |
| `403` | Product/Plan/subscription or policy denial | Inspect [entitlement resolution](../publish/entitlements), then the trace decision. |
| `502`/`504` | Target server, TLS, or upstream timeout | Test target health from the selected fleet and inspect Flow target errors. |
| Preflight rejection | Revision references an unavailable resource | Fix target, policy, Flow, or runtime type before deploying. |
| Request reaches old behavior | Revision not deployed to this fleet | Compare deployment history and runtime projection; do not copy files manually. |

## Next step

Extend the API with [OpenAPI import](../build/openapi-import), or connect a [Worker listener](event-worker)
when the operation should run asynchronously.
