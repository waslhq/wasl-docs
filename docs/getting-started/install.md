---
title: Install and run
sidebar_position: 3
---

# Install and run

Wasl has two supported local paths in the parent repository: run from a source checkout, or build a
portable distribution and use its launcher. The components remain separate processes in both cases.

## Source checkout

From the repository root:

```bash
mvn -q clean install
```

Start the control plane and only the data planes needed for your test:

```bash
./run-studio.sh                 # Studio, port 9090
./run-api-gateway.sh            # API Gateway, port 8090; control 8190
./run-ai-gateway.sh             # AI Gateway, port 8092; control 8192
./run-event-gateway.sh          # Event Gateway, port 8091; control 8191
./run-worker.sh                 # Worker, port 8093; control 8193
./run-mcp-gateway.sh            # MCP Gateway, port 8094; control 8194 (Preview)
./run-portal.sh                 # Portal, port 9091 (when consumer credentials are needed)
```

You do not need to start every process. For an API-only experiment, Studio and the API Gateway are
enough. Keep internal control ports reachable only from the control plane or an operator network.

## Portable distribution

The parent repository's installer guide describes the launcher and profiles:

```bash
scripts/build-dist.sh
DIST_VERSION="${OWNER_APPROVED_VERSION:?Set OWNER_APPROVED_VERSION before using the distribution}"
cd "dist/wasl-${DIST_VERSION}"
cp conf/wasl.env.example conf/wasl.env
./bin/wasl list
./bin/wasl start --profile control-plane
./bin/wasl start gateway worker
./bin/wasl status
```

The optional bundled runtime removes the host Java prerequisite for the distribution. Preview the
installer with `--dry-run` before writing system files. Native package channels are outside the
current documented distribution surface.

## Database migrations

Use the repository's explicit migration workflow before a runtime that requires the database:

```bash
scripts/migrate.sh status
scripts/migrate.sh apply
```

The exact database URL and credentials are environment-specific. Confirm the schema with the
repository's verification script and keep backups before applying upgrade fragments.

## Next step

Use [First governed request](first-request) for the API path, or jump to a [gateway guide](../gateways)
for AI, Event, Worker, or MCP-specific setup.
