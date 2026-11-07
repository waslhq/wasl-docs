# Native Product operations and metadata capture review — November 3, 2026

Reviewed tenant/fleet/Bundle/proxy-qualified path/verb rules and immutable original ingress identity.
All is explicit; GET does not imply HEAD/OPTIONS. Segment wildcards, encoded/dot path rejection,
legacy template/Bundle grants, consumer App status and captured Plan admission remain separate.
Reviewed reader build/capability/process fences, derived fleet capability cleanup, SQL writer guard
against old control-plane broadening, migration idempotence and downgrade refusal. REST Product
candidate reads no longer load unrelated protocols. Product rows show rules in view/edit modes.

Reviewed DB-backed admin capture scope, frozen processes, per-reader duration/count bounds,
asynchronous configuration refresh, monotonic runtime budgets, bounded process caches, stale/error
skip behavior and heartbeat count semantics. Metadata is allowlisted before all ObservabilityEngine
sinks. Public boolean headers require explicit local opt-in and are ignored in production. Session
links query only owned session-tagged events; ordinary tracing/metrics/external logs remain separate.
No lossless recording, fleet-wide count, payload diff, streaming, arbitrary Flow/Worker, early-router
error or post-client completion claim is made. Existing 30-day telemetry retention/sweep applies;
session rows retain lifecycle metadata. UI lists twenty sessions within thirty days.

Reviewed credential table expiry labels without changing credential/subscription admission. Retained
readiness/rollout evidence and documented coordinated migration/upgrade boundaries. Existing broad
manifest drift and unrelated edits are preserved. Qualification receipts live in the implementation
repository; no production throughput/load or enterprise security certification is implied.
