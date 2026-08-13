---
title: Ports
sidebar_position: 2
---

# Ports

Data-plane public ports and internal control ports are intentionally distinct. Expose public ports
through the edge; keep control ports private to Studio, runtime agents, and health probes.

| Service | Public HTTP | Internal control | Notes |
| --- | ---: | ---: | --- |
| API Gateway | `8090` | `8190` | Synchronous API traffic |
| Event Gateway | `8091` | `8191` | HTTP produce/consume and event metrics |
| AI Gateway | `8092` | `8192` | OpenAI-shaped `/v1/*` traffic |
| Worker | `8093` | `8193` | Jobs and worker operations |
| MCP Gateway | `8094` | `8194` | Streamable HTTP tools and governed egress (Preview) |
| Studio | `9090` | — | Control-plane UI and REST APIs |
| Portal | `9091` | — | Developer Portal and OAuth authorization server; UI dev server uses `3000` |

## Routing examples

Tenant and fleet routing for data planes follows:

```text
http://<tenant-slug>.<fleet-slug>.localhost:<public-port>/<path>
```

The fleet segment is optional for the tenant's default fleet. The API Gateway's runtime type is
`api-gateway`; `gateway` is a deprecated read-only alias in control-plane data.

## TLS

TLS normally terminates at the edge. Native runtime TLS is opt-in through `HTTPS_PORT` and keystore
settings. Native mTLS adds truststore settings and can make the client certificate available as
`auth.mtls` inside the request context.

## Next step

Compare the [supported surfaces](surfaces) with the [gateway overview](../gateways) before opening a
firewall or writing a client base URL.
