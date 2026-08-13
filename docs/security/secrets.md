---
title: Secrets and vault references
sidebar_position: 7
---

# Secrets and vault references

Bundles, routes, policies, target servers, adapters, and plugins should contain references to
secrets, not secret values. Wasl supports a database-backed secret model and provider-specific
vault integrations described in the source security guides. Keep the control-plane encryption key
external in production.

## Secret classes

| Secret | Typical owner | Public documentation rule |
| --- | --- | --- |
| `WASL_SECRET_ENCRYPTION_KEY` | Platform operator | Show the variable name and format only; never show a value. |
| Provider/API key | AI or integration operator | Store a vault reference on the provider or target profile. |
| Adapter credential | Fleet operator | Bind the reference in the fleet layer; do not put it in a bundle revision. |
| TLS keystore/truststore | Edge/runtime operator | Mount protected files or provider references with explicit rotation. |
| Portal signing/encryption material | Portal operator | Use the production key-encryption configuration and admin gate. |

## Studio workflow

1. Create a secret reference in the tenant or fleet scope allowed by the resource.
2. Grant only the runtime or control-plane service identity that needs to resolve it.
3. Bind the reference to a target server, provider profile, adapter, identity provider, or plugin
   configuration.
4. Publish and deploy; the runtime resolves the value at execution time and does not add it to
   bundle exports.

## Rotation workflow

1. Add the new value under a new reference or version while retaining the old value for the
   documented overlap window.
2. Update the target/provider/fleet binding and deploy a revision.
3. Verify a request, adapter operation, or provider health check without logging the secret.
4. Revoke the old value and confirm audit rows contain action metadata only.

## Failure modes

- Missing reference: deployment/preflight or runtime resolution fails closed; do not copy the value
  into JSON to make the smoke test pass.
- Permission denied: the service identity cannot read the scoped secret; fix the scope, not the
  tenant boundary.
- Stale value: rotate and redeploy the binding; inspect provider response metadata only.

## Next step

Combine this guide with [mTLS certificates](mtls-certificates), [egress allowlists](egress), and
[production safety](../operations/production).
