---
title: Adapter SDK and TCK
sidebar_position: 4
---

# Adapter SDK and TCK

The Adapter SDK is the stable contributor contract. A plugin should compile against `adapter-sdk`
only, implement the required lifecycle, and use the Adapter TCK before marketplace submission.
Anything in `core`, `engine`, `policies`, or `analytics` outside the SDK is internal.

## Supported extension points

| Interface | Purpose |
| --- | --- |
| `IntegrationAdapter` | Required initialize/execute/close lifecycle |
| `ConnectionProvider` | Named connection profiles and pooling |
| `AdapterDiscovery` | Describe operations/capabilities for Studio |
| `AdapterListenerProvider` | Push/listener integration for Worker |
| `WorkerPollable` | Optional checkpoint/poll contract |
| `PluginMetricsAware` / `PluginMetrics` | Calls, errors, and gauges in Analytics |
| Manifest types | Identity, capability, compatibility, distribution, signature |

The SDK compiles at Java 17 for contributor compatibility even though the platform runtime is Java
25. Additive optional interfaces are preferred over breaking required methods.

## Author workflow

1. Implement the adapter against `adapter-sdk` only.
2. Keep calls bounded, close resources idempotently, and avoid static tenant/global state.
3. Add a manifest with stable ID/version, capabilities, config schema, and `engineRange`.
4. Use secret refs in configuration schemas; never hard-code credentials.
5. Package a `.wasl-adapter` bundle and sign it for the intended trust tier.
6. Run `AdapterContractVerifier` and inherit `AdapterContractTest` where practical.
7. Install in an isolated tenant/fleet, test connection, Flow calls, listener lifecycle, hot reload,
   and uninstall/drain behavior.

## TCK checks

The TCK checks lifecycle behavior, idempotent close, optional connection/discovery contracts, manifest
required fields, implementation/kind, and compatibility range shape. A green TCK is evidence of
contract conformance, not production maturity or backend availability.

## Compatibility and release

Use SemVer: patch for internal fixes, minor for additive optional SPIs, major for breaking changes
after a deprecation cycle. Set `WASL_ADAPTER_COMPATIBILITY_REQUIRED=true` in a qualification fleet to
turn engine-range warnings into refusal.

## Minimal manifest fragment

```json
{
  "id": "<plugin-id>",
  "name": "<display-name>",
  "version": "<semver>",
  "implementationClass": "<your.package.Adapter>",
  "compatibility": {"engineRange": ">=<owner-approved-version>,<next-major-version>"},
  "capabilities": {"flow": true, "listener": false, "connectionTest": true}
}
```

Replace every placeholder before packaging. The example is not a release declaration.

## Failure recovery

- TCK fails: fix contract behavior before catalog submission.
- Signature fails: verify manifest ID, signer certificate, and operator trust anchor.
- Compatibility mismatch: adjust the implementation or publish a range that reflects tested engine
  versions; do not disable the check to conceal a mismatch.
- Runtime load fails: preserve the previous version, inspect registry logs, and remove only after no
  deployed revision depends on it.

## Next step

Read [Marketplace operations](marketplace) and [adapter maturity](adapters), then consult the parent
repository's SDK/TCK source when implementing code.
