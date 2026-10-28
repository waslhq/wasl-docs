# Canvas Configuration values review — 2026-10-29

Reviewed Canvas, Configuration and named-target instructions against the merged strict configuration
contract and this authoring enhancement. Pickers request only tenant/fleet Value metadata, retain
runtime getter references, label JSON types and preserve missing references. Secrets are excluded.
Mapping/condition/parameter/path parsing recognizes the closed getter form without executing it in
browser previews. Canvas Path owns its compact config token; no global interpolation is added.
Named http targets and their existing timeout/authentication boundaries are unchanged.

The synthetic local HTTP test covers compiled Canvas path/query reads, encoded path segments,
typed zero/false, next-execution updates and host-only target authentication. Controller coverage
checks viewer access to this tenant's metadata and excludes foreign values and Secret names.
Browser and final test results are recorded in the source checkout's qualification record.

Also reviewed the mapping and Worker profiles affected by shared Canvas sources. Resource mapping
JSON formats and Flow JS adapter calls are unchanged; new Configuration choices are documented for
Canvas. Worker still resolves in its admitted tenant/fleet and retains existing durable/retry/write
recovery contracts. Reference/API/tutorial pages watched through the Worker profile need no new
public endpoint or runtime-support claim.
