---
title: Worker
sidebar_position: 5
---

# Worker

Worker runs asynchronous Flow jobs, schedules, retries, leases, listener fan-out, and dead-letter
queue (DLQ) handling on port `8093` with an internal control port `8193`.

## Start and register

Create a fleet with runtime type `worker`, issue a one-time registration token, then start the
runtime with the token in its environment:

```bash
WASL_RUNTIME_TOKEN="<runtime-token>" ./run-worker.sh
curl -s http://localhost:8193/health/live
curl -s http://localhost:8193/health/ready
```

Port `8193` is an internal control surface. `/control/health` remains a compatibility alias for
readiness; use `/health/live` and `/health/ready` for new probes.

Deploy a Worker-capable bundle to that fleet and publish it through a Product and Plan. Unpinned
jobs run the revision currently deployed to the Worker fleet; pin a revision only when a test needs
an inactive snapshot.

## Submit a job

The target is a nested object:

```bash
curl -s -X POST http://localhost:8093/jobs \
  -H "Authorization: Bearer <portal-issued-app-key>" \
  -H 'Content-Type: application/json' \
  -d '{
    "target": {"bundleName": "worker-demo", "flowName": "echo"},
    "payload": {"hello": "world"}
  }'
```

Worker authenticates a Portal App key in the `Authorization: Bearer` form. The bare localhost URL
is a local-runtime shortcut; use the tenant/fleet hostname at the edge. Keep the key placeholder
private and replace it only in a disposable shell.

An accepted request returns a job identifier and `QUEUED` status. Poll `/jobs/<job-id>`, cancel
through `/jobs/<job-id>/cancel`, or replay a DLQ job through `/jobs/<job-id>/replay`.

## Submit-time checks

An unpinned target must have an active deployment on the Worker fleet or the request returns
`422 target_not_deployable` without enqueueing. The App must also be subscribed to the target bundle,
otherwise the request is `403`. Use Worker when retries, leases, or DLQ semantics matter or when a
client request should not wait for the work.

## Next step

Compare [Event Gateway](event) fan-out with [MCP cross-plane bindings](mcp), then use [Verify and
troubleshoot](../getting-started/verify) for job health and trace checks.
