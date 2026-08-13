---
title: Threat model and shared responsibility
sidebar_position: 2
---

# Threat model and shared responsibility

This page is an operator-facing threat model, not a security certification or an availability
promise. Wasl provides tenant-aware authorization, policy enforcement, egress checks, and audit
surfaces. Your edge, identity provider, database, secret store, and runtime host still require
independent hardening.

## Boundary model

```mermaid
flowchart LR
  caller[Consumer or operator] --> edge[TLS edge / ingress]
  edge --> data[Wasl data plane]
  data --> policy[Identity + tenant + policy checks]
  policy --> target[Target, provider, adapter, or MCP upstream]
  control[Studio + Portal control plane] --> data
  control --> evidence[Audit + trace + evaluation evidence]
  secrets[Vault / secret provider] --> control
  secrets --> data
  classDef boundary fill:#f4f7f8,stroke:#24343b,color:#142027;
  classDef sensitive fill:#eef3f5,stroke:#24343b,color:#142027;
  class edge,data,policy,target boundary;
  class control,evidence,secrets sensitive;
```

The edge is the first trust boundary; the runtime must not infer trust from an arbitrary client
header. The policy boundary is repeated on each data-plane request, including asynchronous Worker
jobs and MCP tool calls. Control-plane actions are tenant-scoped and recorded separately from
runtime evidence.

## Threats and controls

| Threat | Wasl control | Operator responsibility |
| --- | --- | --- |
| Credential theft | App credentials, OAuth/JWT verification, revocation, and audit metadata | Protect vaults, rotate keys, and avoid putting tokens in logs or shell history. |
| Cross-tenant access | Database tenant isolation, session binding, tenant-aware routing, fleet scopes | Use trusted routing and verify tenant selection after login; do not share databases without the documented tenant settings. |
| SSRF or private-network reachability | AI and MCP egress guards, allowlists, external-MCP approval | Review every destination, keep private egress disabled unless required, and monitor drift. |
| Control-plane exposure | Loopback/private control binding and `CONTROL_AUTH_TOKEN` | Restrict firewall and network policy; never route control ports through a public ingress. |
| Malicious bundle or plugin | Flow sandbox controls, policy checks, plugin signature/TCK checks | Review source and signatures, pin versions, and isolate build/install credentials. |
| Data leakage in evidence | Truncation, redaction/masking policies, secret-free audit rows | Set retention for the tenant's legal need and review exports before sharing. |
| Provider or broker outage | Retry/circuit policies, DLQ, health checks, and trace events | Set bounded retries, test recovery, and avoid treating retries as delivery guarantees. |

## Review workflow

1. Draw the edge, control-plane, data-plane, database, Redis, and egress boundaries for the target
   topology.
2. List every credential and secret reference, its owner, rotation method, and revocation test.
3. Test `401`, `403`, policy rejection, destination rejection, and control-port isolation with
   non-production data.
4. Confirm audit and trace exports are protected like production data.

## Failure modes

- A runtime may refuse to start when a required production secret, database, Redis cluster, or
  control token is missing. Treat that as a guard, not a reason to enable insecure mode.
- An identity can authenticate successfully and still receive `403` when its tenant, plan, grant,
  or policy scope does not match.
- An external MCP catalog can be empty or frozen after drift even though the upstream is reachable;
  review approval and identity state before changing network rules.

## Next step

Apply the boundary to [tenant RBAC](tenant-rbac) and [egress controls](egress), then document the
resulting assumptions in your deployment review.
