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

## External user guidance expansion — 2026-10-03

Added detailed log-export, Kafka, JDBC, and Redis task guides and linked them from the landing page,
section overviews, Flow guide, catalog, and environment reference. Removed the authoring checklist
from public navigation and replaced deployment table/projection explanations and maintainer release
instructions with customer workflows. Retained operator configuration and SDK contracts.

Reviewed exact configuration and result shapes against `LogExportConfig`, `LogExportPipeline`,
`HttpSinkDelivery`, all seven sink implementations, `RuntimeId`, `AdapterBinding`, Kafka adapter and
listener implementations/manifests, Redis adapter, and the JDBC guide. Corrected the retry variable
to `LOG_EXPORT_RETRY_MAX`; documented OTLP/gRPC separately from raw HTTP delivery, queue-loss limits,
and manual dead-letter replay. Kafka examples use `produce`/`consume`, `maxMessages`, connection-level
topics, serialized payloads, and acknowledgement attributes. No unsupported batch operation or
producer record-header forwarding is promised.

This pass validates documentation syntax and links, not live Kafka/Redis/database/collector delivery.
No running tenant, deployment, runtime, or customer data was changed.

## Lifecycle completeness review — 2026-10-03

Added a public integration lifecycle with completion checks for setup, workload choice, authoring,
testing, deployment, publication, promotion, operations, change, recovery, and retirement. Added an
operations runbook covering routine and workload-specific checks, release, incidents, rollback,
three distinct replay boundaries, rotation, backup/recovery, and retirement. Expanded deployment
rollback/undeploy and test-to-ingress verification. Reviewed against existing public tutorials,
Studio workspace guide, deployment contract, fixture runner, database scripts/guides, credential
lifecycle, and gateway-specific behavior. No live deployment or integration qualification is claimed.

Kubernetes task guidance was checked against chart values, templates, production preflight, ingress,
NetworkPolicy, and overlays. The documented overlay passes `helm lint` and `helm template`. Each
external-database component is instructed to supply actual `POSTGRES_PASSWORD` through its own
Secret; no assumption is made that `externalDatabase.existingSecret` alone resolves it. The example
uses externally managed PgBouncer, with the required prepared-statement/reset safeguards stated.
The chart's ingress-only NetworkPolicy and the difference between Helm and bundle rollback are
explicit. No cluster was installed and no credentials were read or created.

Browser preview confirmed lifecycle → operations navigation, the runbook content, and the Kubernetes page/layout. All 117 MDX pages compile; native broken-link checking and new shell syntax checks pass. Local Mintlify search requires CLI login and was not qualified in this pass.


## Additional task detail and fresh-user review — 2026-10-03

Reviewed connector configurations and operation dispatch/result construction against the seven
adapter implementations and manifests. Results consistently use `adapters.invoke(...).payload`;
SQL helper unwrapping is separate. Recorded Mongo updateMany/deleteMany filter risks, Rabbit autoAck
and messageId acknowledgement, MQTT bounded subscription timing, OpenSearch raw bulk index metadata,
pgvector delete-by-id/dimension behavior, S3 GET presigning/text decoding, and AWS credential-chain,
receipt-handle, visibility/redelivery boundaries. Added a declarative connector task based on its
current guide and sample package. No new backend/topology support is claimed.

Reviewed Flow request/response/HTTP/adapter/context/utils/blocks bindings and generated Canvas
helpers, including worker metadata and deliberate retry/terminal/cancellation hooks. Corrected
blocks.auth identity-provider implications and used the actual 60-second block breaker reset default.
Reviewed five-field cron, schedule deployment UI, overlap, and current-time scheduler advancement.
Reviewed fixture runner flags, secret injection, real exit/report behavior, deployment endpoints,
OAuth provider profile fields and canonical providerRef, SecretProviderFactory/profile configuration,
and secret alias versus direct runtime provider resolution.

Fresh-user review followed the public installation → quickstart → test → deployment/publication →
promotion/rollback → operations → retirement sequence, adding explicit roles, consumer-credential
requirements, exact fixture naming, and stage completion checks. Preview testing caught a JSON
asset URL returning 404 despite static link validation. The public guide now embeds the complete
copyable fixture and identifies its repository file rather than promising an unserved download.
Moved authenticated fixture replay after App credential setup in the learning sequence.

Validation: all 129 MDX pages compile; navigation, anchors, assets, JSON examples, and native broken
links pass; 4 docs-validator tests pass; 8 existing fixture-runner tests pass (the temporary localhost
server test required socket access outside the sandbox); 13 new JavaScript and 4 shell examples pass
syntax checks; the quickstart fixture passes the actual offline CLI. Browser preview verified the
updated learning path and rendered Flow reference, including tables/navigation. Maintainer material
remains under meta and is absent from served navigation. No live customer credentials, backend
resources, deployments, schedules, or database data were changed. Authenticated real-backend,
Kubernetes, identity-provider, and disaster-recovery acceptance remain unperformed.


## Design/Operate/Publish/Analyze/Observability/Security review — 2026-10-03

Matched public coverage to `useWorkspaces.js`, router paths, and existing section/task guidance.
Added six pages: Studio workspace task guide, runtime registration/maintenance, dashboards/reports,
alert configuration, managed Portal operation, and App/subscription management. Corrected stale
Integrations navigation to Design, separated Design logical Targets from fleet endpoint bindings,
and linked every current workspace leaf to its workflow and completion check.

Reviewed fleet registration wizard, fleet member actions, enrollment docs, and GatewayRouter health
handlers. Documented one-time enrollment tokens and per-instance credential paths; Drain is currently
informational and removal does not stop the process. Corrected API public probes to `/__health/live`
and `/__health/ready`; standardized `/health/*` probes remain on protected runtime control ports.

Reviewed CustomReportsView, ApiMetricsView, DeveloperAnalysisView, UsageCostView, OAuthProviderHealthView,
AlertsView, AlertRulesView, SlaConfigView, AnalyticsController/Service, provider egress guard/shared
EgressGuard, PortalDetailView, ConsumerAppDetailView, Session, and AuditLogController. Tracing PUT
supports switches/rate cap, preserves retention, and has no sampling option; global writes require
platform administration, selected API changes require Developer/Admin. Cost absence is not zero cost;
MCP rate-card accounting is not promised. Rules, SLA form defaults/units, ack persistence checks, and
notification delivery boundaries are explicit. Saved reports are definitions, not result snapshots.

Expanded security guidance for role changes/session verification, tenant-versus-consumer identities,
certificate inventory versus actual TLS attachment, best-effort audit writes and scoped time filters,
and hostname-based allowlists with independent address/transport restrictions. No internal roadmap,
class names, tables, or maintainer details were added to served guidance.

Validation: 135 MDX pages compile and pass navigation, assets, anchors, links, icons, and JSON checks;
4 validator tests pass and native broken-link checking passes. Browser preview confirms the workspace
map and navigation into the reports page with rendered tables. Live runtime enrollment, consumer
approvals/credential issuance, alert firing/notification delivery, and TLS/security scenarios were not
executed; no tenant, credential, deployment, runtime membership, or user access was changed.
