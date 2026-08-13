---
title: Plugin architecture and lifecycle
sidebar_position: 2
---

# Plugin architecture and lifecycle

An adapter plugin is a signed `.wasl-adapter` bundle with a manifest, implementation, capabilities,
configuration schema, compatibility range, and optional listener/connection/discovery/telemetry SPIs.

```mermaid
flowchart LR
  Catalog[Marketplace catalog] --> Review[Trust and compatibility review]
  Review --> Install[Install at global or tenant scope]
  Install --> Verify[Signature and engineRange verification]
  Verify --> Load[Runtime registry load]
  Load --> Configure[Fleet/environment config]
  Configure --> Test[Test connection/health]
  Test --> Reference[Reference from a deployed revision]
  Reference --> Use[Flow or Worker execution]
  Use --> Upgrade[Upgrade / drain]
  Upgrade --> Load
  Load --> Remove[Remove from future revisions or uninstall]
  Remove --> Archive[Audit and recovery evidence]
```

## Manifest identity

The `id` in the Marketplace listing and manifest must match. Include stable name/version/vendor,
implementation class or declarative kind, capabilities, configuration schema, and
`compatibility.engineRange`.

```json
{
  "id": "example-adapter",
  "name": "Example Adapter",
  "version": "<semver>",
  "kind": "coded",
  "compatibility": {"engineRange": ">=<owner-approved-version>,<next-major-version>"},
  "capabilities": {"flow": true, "listener": false, "connectionTest": true}
}
```

The version values above are placeholders; the owner must choose a real compatibility range before
publishing.

## Runtime lifecycle

Install is complete only when the artifact passes verification and loads into the runtime registry.
Configuration is then resolved per scope/fleet/environment. Connection test validates the configured
backend. A deployed revision that references the configured alias is the point at which listener/Flow
use becomes active; Studio does not expose a separate plugin enable/disable toggle.

Hot reload drains in-flight calls before replacing an implementation. Authors should keep per-call
state bounded and make `close()` idempotent.

## Trust, maturity, and compatibility

- **Trust tier:** `core`, `verified`, `community`, or planned/catalog-only. It describes provenance
  and signing, not operational maturity.
- **Maturity:** `production`, `beta`, `preview`, `roadmap`, or `unspecified`. It describes evidence
  completeness, not who signed the artifact.
- **Compatibility:** `engineRange` warns by default and can refuse incompatible plugins when
  `WASL_ADAPTER_COMPATIBILITY_REQUIRED=true`.

## Failure recovery

If install or load fails, keep the previous working version installed where supported, inspect the
signature/compatibility/config error, and use the tenant/fleet scope to avoid cross-tenant changes.
Do not rescan or delete artifacts blindly. Record the plugin ID, version, scope, fleet, and runtime
in the audit event.

## Security boundary

Plugins run code in the runtime's process and can reach configured adapters/targets. Signature and
trust controls reduce provenance risk; they do not sandbox a trusted plugin's business behavior.
Use least-privilege fleet secrets, operator review, and an isolated test fleet for third-party code.

## Next step

Read [Marketplace operations](marketplace) to install safely, or [Adapter SDK/TCK](adapter-sdk) to
build a plugin without depending on Wasl internals.
