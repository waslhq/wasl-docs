---
title: First governed request
sidebar_position: 4
---

# First governed request

This walkthrough uses the API Gateway because it has the smallest end-to-end surface. The same
governance spine applies to AI routes, event endpoints, Worker jobs, and MCP tools.

## 1. Start the two local processes

```bash
./run-studio.sh
./run-api-gateway.sh
```

Check the internal control endpoint:

```bash
curl -s http://localhost:8190/health/live
curl -s http://localhost:8190/health/ready
```

The control port is for operators and probes only. `/control/health` remains a compatibility alias
for the readiness check; use `/health/live` and `/health/ready` for new probes, and never expose
port `8190` as consumer ingress.

## 2. Author an API and Flow

In Studio, create a bundle and a `GET /orders/{id}` API. Attach a Flow that returns a deterministic
JSON response:

```javascript
const id = request.pathParams.id;

response.status = 200;
response.setHeader('content-type', 'application/json; charset=utf-8');
response.json({
  id,
  status: 'accepted',
  source: 'flow'
});
```

Create a revision, deploy that revision to an `api-gateway` fleet, then publish the API through a
Product and Plan. The App credential belongs to the consumer; do not use the short key identifier
in place of the secret credential.

## 3. Call the data plane

Tenant and fleet routing use the hostname pattern below. The fleet segment is optional when the
tenant has a default fleet:

```bash
APP_API_KEY="<app-api-key-secret>"

curl -s "http://<tenant-slug>.<fleet-slug>.localhost:8090/orders/123" \
  -H "x-api-key: ${APP_API_KEY}"
```

Expected response:

```json
{
  "id": "123",
  "status": "accepted",
  "source": "flow"
}
```

With the default Portal-enabled posture, the App credential is required and the gateway resolves it
to the tenant, subscription, Product, and Plan before running the Flow. This example uses the
Portal API-key header; use the credential mode configured by the Product only when the owner has
documented that mode. A public API is an explicit policy decision, not a default to assume.

## What this proved

- Studio owns authoring and revision creation.
- A fleet owns placement and environment-specific configuration.
- Deployment is a database operation that selects a revision for a fleet; it is not file copying.
- The data plane resolves tenant and fleet before Flow execution.
- Product, Plan, and App access can be audited independently of the Flow response.

## Next step

[Verify and troubleshoot](verify) the control and data paths. Then compare the [API Gateway guide](../gateways/api)
with the [AI governance path](../governance/ai-governance).
