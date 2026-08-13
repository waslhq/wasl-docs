---
title: Database migrations, backup, and restore
sidebar_position: 8
---

# Database migrations, backup, and restore

PostgreSQL stores tenants, resources, deployment intent, runtime projections, credentials,
analytics, and audit evidence. Wasl uses a consolidated bootstrap for fresh installs and ordered
SQL fragments through an explicit migration runner for upgrades. Boot-time auto-apply is
intentionally not wired.

## Fresh install

1. Provision PostgreSQL with a private network policy and tenant-safe connection settings.
2. Run the current consolidated bootstrap from the parent distribution.
3. Run `VERIFY_SCHEMA.sql` and record the schema version before starting Studio or data planes.

## Upgrade workflow

```bash
./scripts/migrate.sh status
./scripts/migrate.sh dryrun
./scripts/migrate.sh apply
```

The migration runner applies pinned `NNN_*.sql` fragments in order, records filename and checksum
history, and supports baseline/status/dry-run and documented `.down.sql` rollback. Review the exact
fragment and backup before apply; never edit a previously recorded fragment in place.

## Backup and restore

1. Run the platform backup script and verify the artifact checksum.
2. Restore into a throwaway database with the restore script.
3. Run schema verification and row-parity checks, then perform the documented DR drill before
   declaring the backup usable.
4. Keep tenant and audit retention requirements in the backup policy; encryption and access belong
   to the database operator.

## Failure modes

- Checksum drift: stop and reconcile the fragment with the release owner; do not force the runner.
- Migration partially applied: inspect `schema_migrations`, restore or apply the documented
  rollback, and rerun verification.
- Pool exhaustion: inspect Studio control-plane pool and runtime Hikari pools separately; scale or
  front PostgreSQL with PgBouncer using the tenant-GUC/prepared-statement safeguards.

## Next step

Read [clustering and Redis](clustering) and [deployment upgrades](deployment-upgrades) before a
multi-runtime rollout.
