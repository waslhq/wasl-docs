# Shared API policy and hook review — November 3, 2026

Reviewed the working-tree implementation based on PR 341: immutable tenant publications, one-file
consumer snapshots, stage/digest and source immutability checks, administrator fleet hooks, impact/CAS,
transactional fleet membership/deployment fencing, finite DB cache freshness, fail-closed errors and
observed generation/digest metadata. Closed publication profile excludes secret/provider/file references.
Hook qualification is the DB-backed, buffered native profile, without new runtime ports, call parameters,
JavaScript callouts or global hooks for DB-less/Worker/streaming execution. Guidance is explicit about
runtime observations versus real request proof and eventual reader convergence.

Updated the shared guide and affected Bundle/model/fleet/deployment guides. Existing edits and broader
source drift are preserved. This semantic review does not reset unrelated source profile fingerprints.
