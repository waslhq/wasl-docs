---
title: Marketplace operations
sidebar_position: 3
---

# Marketplace operations

Marketplace is the operator workflow for browsing a catalog, installing a plugin, configuring it,
testing a connection, and safely upgrading or removing it. A catalog entry is not an active
runtime binding until it is configured for the tenant/fleet and referenced by a bundle or listener.

## Browse and review

In Studio **Design → Marketplace** (the sidebar label is **Marketplace**):

1. Search by plugin name or vendor, then inspect the canonical product ID, version, categories,
   capabilities, scopes, available versions, and any certification metadata shown in the catalog.
2. Read the plugin description and declared capabilities. Configuration fields and secret references
   are supplied when the installed plugin is configured; do not treat catalog text as a credential.
3. Confirm the intended install scope: `global` for all tenants or `tenant` for one tenant.
4. Review certification/trust metadata and any preview boundary before installing. Only versions
   listed as available are installable; an entry marked **Coming Soon** is informational.

Never treat a catalog listing without an installable version as a promise. Planned entries are not
installable.

## Install and configure

1. Select a version and install scope.
2. Confirm signature verification and compatibility result.
3. Open **Design → Plugins**, select the installed plugin, and choose **Configure**.
4. Save configuration for each target fleet/environment. Use secret refs, not plaintext values.
5. Run **Test Connection** in the same scope/fleet that will execute the Flow.
6. Add the plugin alias/connection to a new bundle revision or listener.

Global installation does not mean global credentials. Fleet/environment configuration remains an
explicit layer.

## Configure and remove runtime use

Studio does not expose a separate enable/disable toggle for installed plugins. A plugin becomes
usable when its configuration is saved for the target fleet and a bundle revision or listener
references its alias. To stop new use, deploy a revision that no longer references the alias (and
coordinate listener ownership with the Worker); keep the installed artifact while investigating.

## Upgrade and uninstall

1. Select the newer compatible version in the catalog, or install a signed artifact when the
   extension is not published in the catalog.
2. Test it in a non-production fleet with a copy of the configuration (secret refs, not values).
3. Deploy a new revision that references the upgraded plugin and verify the connection and Flow.
4. Observe traces, adapter metrics, and error rates before changing the next fleet.
5. Uninstall only after no active revision/listener requires the old version. The **Uninstall**
   action removes the installed plugin; keep a tested prior artifact if a rollback may be needed.

Do not delete a plugin to hide a failed deployment. Keep audit and artifact metadata for recovery.

## Trust and development mode

Production signature verification is required. A local development-only signature-disabled mode may
be set with `WASL_ADAPTER_SIGNATURE_DISABLED`, but it must not be enabled with production
database/runtime signals. Apply the setting consistently to Studio and Gateway when testing unsigned
artifacts.

## Failure modes

| Symptom | Cause | Action |
| --- | --- | --- |
| Signature verification failed | Missing/untrusted signer | Add the correct trust anchor or use an isolated dev test; do not bypass in production. |
| Plugin not installed for tenant | Scope/tenant mismatch | Recheck canonical ID and active Studio tenant. |
| Connection test fails | Missing fleet/environment config or backend unavailable | Select the intended context and inspect secret/URL/TLS. |
| Works in one fleet only | Layering drift | Compare fleet plugin config and target references. |
| Listener starts twice | Multiple Worker owners | Assign one listener owner per group and verify deployment. |
| Upgrade breaks Flow | Compatibility/capability change | Deploy the prior known-good revision/version and inspect the plugin manifest compatibility metadata. |

## Security boundary

Marketplace access is an operator action. Tenant-scoped installs must not leak artifacts or config to
other tenants. Plugin logs/metrics can contain backend metadata; apply the same redaction and retention
rules as Flow logs.

## Next step

Read [adapter maturity](adapters) before selecting a connector, or [Adapter SDK/TCK](adapter-sdk) for
publisher workflow.
