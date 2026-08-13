---
title: Environment variables
sidebar_position: 6
---

# Environment variables

Runtime configuration is environment-driven. The names below are safe public references; values,
tokens, keys, hostnames, and provider credentials belong in a deployment secret manager. The parent
distribution's `.env.example` and runtime entry points remain the authority for a specific release.

## Safety and ports

| Variable | Purpose |
| --- | --- |
| `WASL_PROFILE` | Selects the production contract or another explicitly supported profile. |
| `WASL_DEV_INSECURE` | Development-only umbrella; refused when a runtime requires the database. Keep unset in production. |
| `WASL_SECRET_ENCRYPTION_KEY` | External 64-hex secret-at-rest key required by production gates. |
| `CONTROL_BIND_ADDRESS` | Bind address for a runtime control API; keep loopback/private. |
| `CONTROL_AUTH_TOKEN` | Token required when a control API is reachable off-host. |
| `GATEWAY_PORT` / `GATEWAY_CONTROL_PORT` | API Gateway public/control ports (defaults `8090`/`8190`). |
| `AI_GATEWAY_PORT` / `AI_GATEWAY_CONTROL_PORT` | AI Gateway public/control ports (`8092`/`8192`). |
| `EVENT_GATEWAY_PORT` / `EVENT_GATEWAY_CONTROL_PORT` | Event Gateway public/control ports (`8091`/`8191`). |
| `WORKER_PORT` / `WORKER_CONTROL_PORT` | Worker public/control ports (`8093`/`8193`). |
| `MCP_GATEWAY_PORT` / `MCP_GATEWAY_CONTROL_PORT` | MCP public/control ports (`8094`/`8194`). |

## Database and clustering

| Variable | Purpose |
| --- | --- |
| `<RUNTIME>_REQUIRE_DB` | Refuse to serve without PostgreSQL; recommended for production. |
| `GATEWAY_CLUSTER_MODE` | Declare shared Redis state for multi-replica data-plane operation. |
| `WASL_CP_DB_POOL_SIZE` | Studio control-plane connection pool size; tune with PostgreSQL/PgBouncer capacity. |

Cluster mode is an honesty switch: every replica must set it and reach Redis or startup fails.

## AI, MCP, and transport

| Variable | Purpose |
| --- | --- |
| `WASL_AI_EGRESS_ALLOWLIST` | Approved AI provider destinations. |
| `WASL_MCP_EGRESS_ALLOWLIST` | Approved external MCP destinations; intentionally separate from AI. |
| `WASL_AI_ALLOW_INSECURE_EGRESS` / `WASL_AI_ALLOW_PRIVATE_EGRESS` | Explicit development/exception controls; review before use. |
| `AI_TRANSPARENCY_HEADER` | Add configured AI transparency headers to `/v1/*` responses. |
| `HTTPS_PORT` | Optional native runtime TLS listener when TLS does not terminate at the edge. |
| `TLS_KEYSTORE_*` / `TLS_TRUSTSTORE_*` | Protected server/client certificate material references. |
| `GATEWAY_MTLS_ENABLED` / `GATEWAY_MTLS_REQUIRED` | Enable or require native mTLS where configured. |

Provider keys such as `OPENAI_API_KEY` are secret values, not documentation examples.

## Logging

`LOG_EXPORT_SINKS` accepts `stdout`, `file`, `http`, `elasticsearch`, `datadog`, `loki`, and `otlp`.
`<RUNTIME>_`-prefixed overrides scope a sink to one data plane. Retry and dead-letter controls use
`LOG_EXPORT_RETRY_*` and `LOG_EXPORT_DEADLETTER_*` families.

## Next step

Apply variables through the [production safety](../operations/production) and [egress](../security/egress)
guides, then use [Ports](ports) to verify the resulting network boundary.
