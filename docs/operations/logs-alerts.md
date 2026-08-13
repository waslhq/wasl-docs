---
title: Logs, exports, alerts, and SLOs
sidebar_position: 6
---

# Logs, exports, alerts, and SLOs

Every data-plane runtime boots structured logging. Export sinks are configured through
`LOG_EXPORT_SINKS` (`stdout`, `file`, `http`, `elasticsearch`, `datadog`, `loki`, or `otlp`) with
runtime-prefixed overrides. Raw HTTP sinks retry with backoff and write to a disk dead-letter path
after exhaustion; an export failure must be visible rather than silently dropping an event.

## Configure a safe sink

```bash
export LOG_EXPORT_SINKS='stdout,file'
export LOG_EXPORT_RETRY_MAX_ATTEMPTS='3'
export LOG_EXPORT_DEADLETTER_DIR='/var/lib/wasl/log-deadletter'
```

Use a secret provider for HTTP sink credentials and restrict the dead-letter directory. Confirm the
runtime-prefixed variable when only one gateway should export externally. Never include
`Authorization`, API keys, provider prompts, or certificate private keys in a custom log formatter.

## Alert inputs

Alert on evidence such as error rate, latency, policy rejection rate, egress rejection, AI cost or
token budget, broker lag, Worker retry/DLQ growth, MCP catalog drift, and database/Redis health.
Define the window, tenant/fleet scope, owner, and runbook for each alert. SLOs are planning
targets—not a Wasl SLA—and should distinguish control-plane operations from data-plane request
latency.

## Verify and recover

1. Emit a disposable test request and locate it in the primary sink.
2. Stop or isolate the sink endpoint and confirm bounded retries and dead-letter creation.
3. Restore the sink, replay or archive dead-letter events according to the retention policy, and
   close the alert only after the dashboard and trace agree.

## Common errors

- No logs: inspect runtime startup and file permissions; do not broaden filesystem permissions to
  world-writable.
- Export retry storm: cap attempts/backoff and fix the sink or network; do not disable logging.
- High AI cost: compare rate-card and model metadata with plan caps; do not infer provider billing
  solely from Wasl estimates.
- Event or Worker alert: inspect offsets, retry attempts, DLQ, and listener ownership before replay.

## Next step

Read [analytics](analytics) and [traces](traces), then add a [troubleshooting](troubleshooting)
entry for every alert that your team owns.
