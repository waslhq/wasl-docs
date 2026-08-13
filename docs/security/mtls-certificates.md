---
title: mTLS and certificates
sidebar_position: 6
---

# mTLS and certificates

TLS normally terminates at the edge. Native runtime TLS is opt-in through `HTTPS_PORT` and
keystore/truststore settings; native mTLS additionally validates a client certificate and exposes
the verified certificate to the request context as `auth.mtls`. Use mTLS for a private service-to-
service boundary, not as a substitute for tenant entitlement or a Product/Plan.

## Prerequisites

- A certificate authority and rotation process owned by your platform team.
- An edge or runtime truststore containing only the intended client CA chain.
- A tenant and fleet where certificate identity can map to an App or service identity.

## Configure and attach

1. Place the server keystore and truststore in a secret provider or protected filesystem. Set
   `HTTPS_PORT`, `TLS_KEYSTORE_*`, and `TLS_TRUSTSTORE_*` through the deployment environment.
2. If the runtime terminates TLS directly, set `GATEWAY_MTLS_ENABLED=true`; set the required flag
   only when every intended caller has a trusted certificate.
3. At the edge, forward the verified client identity through a trusted mapping. Do not accept a
   client-supplied certificate header from the public network.
4. Attach an mTLS authentication policy or App mapping and deploy a new revision.

## Verify

Test three cases with a disposable certificate:

```bash
export WASL_URL='https://<tenant-slug>.<fleet-slug>.<edge-host>:<https-port>'
curl --fail-with-body --cert ./client.crt --key ./client.key \
  "${WASL_URL}/<api-path>"
```

Use the edge URL when TLS/mTLS terminates at ingress, or the runtime's `HTTPS_PORT` when native TLS
is enabled. Test a missing, expired, and wrong-CA certificate to confirm the edge/runtime rejects the request.
Then inspect a redacted trace to verify the identity mapping without exporting certificate private
keys.

## Failure modes and security boundary

- Handshake failure: check truststore chain, hostname, validity window, and edge-to-runtime mode.
- `401`: the certificate is valid but no App or policy identity mapping exists.
- `403`: the mapped identity lacks the Product/Plan, tenant, or fleet entitlement.
- Unexpected identity: remove untrusted forwarded headers and rely on the terminating TLS peer.

Certificate validation proves possession of a private key. It does not authorise every API, model,
event, or tool; keep policy and entitlement checks enabled.

## Next step

Use [secrets and vault references](secrets) for keystore material and the [security baseline](../security)
to review edge/control-port separation.
