# Source review for the user-journey refresh

Reviewed against WASL application source commit `f6536846`, including the policy lifecycle development
update. This documents a content review, not a supported-release declaration or a new runtime qualification.
The public site now contains 110 pages, including 13 new task guides.

## Key source-backed corrections

| Topic | Correction | Source inspected |
|---|---|---|
| Setup | Fresh consolidated bootstrap, schema verification, distinct PG/client and JDBC/app configuration, temporary `superadmin` activation. | `.env.example`; consolidated SQL; migration and distribution scripts. |
| Studio navigation | Design, Publish, Operate, Observability, Analyze, Security; Trace is under Observability. | `studio-control/.../composables/useWorkspaces.js`. |
| Policy order | Stages and effective attachment order, not a fixed automatic type sort; editable drafts versus released revisions. | Policy lifecycle implementation and policy documentation. |
| Policy types | `security.request-validation`; 26 current development types including concurrency and header transform. | Policy service registry and implementations. |
| Concurrency | Per-process admission, scoped API/App/target identity, runtime cleanup and replica limits. | Concurrency policy and request/target lifetime integration. |
| Mapping and utilities | Versioned mapping resources and fixtures; exact decimal strings, array contexts, date/CSV/XML limits. | Mapping and Flow integration utility guides. |
| Flow retries and testing | Correct two-argument `blocks.retry` form; direct Flow test versus API path and deployed verification. | Flow JS guide and test-fixture CLI. |
| AI onboarding | Provider discovery versus compatibility, profile approval, exact route/model release evidence, public alias and consumer entitlement. | AI quickstart, capability matrix, system/evaluation services. |
| Consumer Plans | Snapshot does not freeze serving AI route/provider state. | Product/Plan and AI consumer workflow. |
| Event acknowledgment | `200` on accepted single produce; `207` partial failure; Kafka acceptance and Worker enqueue are not atomic. | `EventRecordHandler`; Worker runtime design fan-out section. |
| Worker | Accepted/queued versus completed, retry/DLQ/cancel boundaries, idempotency. | Worker getting started, public job handling, runtime design. |
| A2A | Preview fixed tenant, unauthenticated agent-header boundary, synchronous execution, in-memory task store, no control port. | Actual A2A entry point and message handler. |
| MCP | Stateless served protocol supports round-robin replicas; egress compatibility remains distinct. | MCP compatibility matrix and operations guide. |
| Recovery | Checksum-paired backup, nonempty-target refusal, transactional restore, DR drill and external recovery dependencies. | `db-backup.sh`, `db-restore.sh`, `dr-drill.sh`, `dr-drill.py`. |
| Docs tooling | Mintlify rather than stale Docusaurus configuration; no invented version-generation command. | Actual `docs.json`, repository files, pinned Mintlify package. |

## Verification

- Parser-based checks cover navigation completeness, frontmatter, Markdown and component links,
  heading anchors, local assets, group icon uniqueness, JSON example syntax, and diagram orientation.
- All MDX pages compile. Unit tests exercise the validator's failure cases and code-block exclusions.
- Mintlify's native broken-link check passes.
- Browser preview verified the landing page, mapping guide/code blocks, policy Mermaid diagram, AI tutorial, and A2A reference. At 390px, the mapping and A2A pages had no document-level horizontal overflow. Temporary viewport overrides were reset.
- Local Mintlify search requires an authenticated Mintlify session; search qualification is not included in this offline content review.

Examples were reviewed against source and statically checked where applicable. This pass did not
execute database bootstrap/restore, change live tenants or deployments, call paid model providers,
or repeat all gateway integration tests. Those operations would change a running environment and
are not required to validate a documentation edit. Existing licensing and supported-release decisions
remain with the project owner.
