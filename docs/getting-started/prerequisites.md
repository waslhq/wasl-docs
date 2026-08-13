---
title: Prerequisites
sidebar_position: 2
---

# Prerequisites

## Tooling

- Java 25 LTS.
- Maven for the multi-module build.
- Node.js 20 or newer for this Docusaurus site (the parent Studio UI may support an older Node release).
- PostgreSQL for the control-plane and runtime stores.
- Redis when you declare clustered runtime mode.
- A Kafka-compatible broker when you use the Event Gateway or Kafka adapters.

The parent repository includes launcher scripts for each runtime. A fresh source checkout is the
most direct development path; a portable distribution can be built with the installer tooling
described in [Install and run](install).

## Database and secrets

Wasl uses PostgreSQL-backed tenant isolation, RBAC, deployments, usage, and audit records. Apply the
consolidated bootstrap for a fresh development database or use the explicit migration runner for
an existing database; boot does not silently apply migrations.

Production data planes require an external `WASL_SECRET_ENCRYPTION_KEY`, a control-plane token, a
reachable database, and a declared cluster posture. Do not paste those values into docs or shell
history. Use a secret manager or an environment file that is excluded from version control.

## Choose a footprint

| Need | Start |
| --- | --- |
| Author APIs and flows | Studio + API Gateway |
| Route model-provider traffic | Studio + AI Gateway + Portal when consumer credentials are needed |
| Publish or consume events | Studio + Event Gateway + Kafka-compatible broker |
| Run durable background work | Studio + Worker |
| Serve governed agent tools | Studio + MCP Gateway (Enterprise Preview) |
| Explore the complete local stack | Use the `all` launcher profile after database setup |

## Next step

Continue to [Install and run](install), then keep [Verify and troubleshoot](verify) open while
starting services.
