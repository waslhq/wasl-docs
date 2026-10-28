# Unified configuration candidate — implementation review, 2026-10-28

This review aligns guides with the candidate. It does **not** approve a customer's release or
existing-data cutover. The Configuration and upgrade guides now describe the implemented reviewed
migration runner, source/deployment recovery rehearsal, admission epoch, fleet-member readiness and
saved/deployed guard lifecycle. Real IAM/vendor/broker operations and a customer's release-image
rollback remain deployment qualification; local historical scripts and grants were not converted.

Reviewed changes:

- One Operate Configuration workspace, typed binding grammar, exact tenant/fleet consumer grants,
  write-only credentials, strict source boundaries, rotation and per-process evidence.
- API/Worker targets and connector schemas, AI governed profiles in every fleet, Event connections,
  external MCP authentication, Worker webhook signing and external guard admission. Product/App
  inbound authorization remains separate. Signed connector maturity and supported runtime modes
  are unchanged by host configuration authoring.
- Flow non-sensitive settings replace retired env/KVM reads. Raw-secret-transforming historical
  scripts require manual source redesign; no automatic replacement or grant is claimed.
- Retired KVM policy navigation, count (25), and generated references. Preserve every remaining
  canonical policy icon; counts derive from the runtime catalog.
- JSON connector examples reviewed against shipped source manifest schemas and host binding opt-ins;
  target, AI, Event, MCP and webhook examples reflect the current server contracts.
- Source fingerprints use the current Configuration page/fields instead of the removed Secrets
  editor. A dedicated configuration profile watches the new resolver/controller/UI/history schema.
- Broader existing fingerprints also cover unchanged execution, consumer authorization, financial,
  tenancy and Portal contracts. Their source changes are wiring/reference protection rather than
  new documented public surfaces. No runtime/API/Worker mode, financial boundary, identity-policy
  or signed Marketplace support claim is expanded.

Evidence: complete UI suite 221 files / 1458 tests, subsequent focused editor checks, 137 focused
configuration tests without skips/failures before final retirement checks, local PostgreSQL encrypted
provider history/CAS, two-tenant/fleet negative tests and a disposable DB archive/restore test.
Native Chrome saved/reopened typed references in both themes, revoked the explicitly approved
synthetic profile grant and disabled its secret, and reopened the connector with zero console messages.
No live model provider, external vault or customer broker was exercised.

The current Configuration screenshot was captured in the signed-in Codex browser using synthetic
resources, then JPEG encoded without layout edits. It was visually reviewed for credentials/customer
data and shows an offline member and missing runtime assignment. No working secret is shown.

Further implementation review: fragment 128, encrypted recipe/journal, unchanged-input checks,
stable revision request IDs, exact placement CAS, source/archive parity, disposable database row
and sequence restore comparison, explicit verify/open, normal startup fencing, current process and
independent verification timestamps. Worker webhook declarations are scoped to deployed fleet heads;
non-secret Flow reads are recent runtime observations. Applied migration fragments 124–127 remain
immutable. No compatibility resolver, inferred permission or live credential was added.

The completion set covered 127 backend tests in 30 suites without failures/errors/skips. The final
Codex browser pass saved/refreshed/reopened the value and disabled secret metadata in light/dark,
restored the original light theme, and confirmed pending readiness. The post-restart console was
clean; analytics errors captured during the intentional build downtime were excluded by timestamp.
