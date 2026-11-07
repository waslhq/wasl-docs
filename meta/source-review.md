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

## PR #234 documentation follow-up (2026-10-05)

Reviewed against merged application commit `f50a2032`. Updated customer-facing bundle authoring,
deployment, policy lifecycle, HTTP tutorial, trace inspection and local log export guidance.

- Numbered drafts save in place; copying uses selected saved source, including older revisions.
- Sealing precedes placement publication; failure or undeployment does not restore editability.
- Stale source tokens apply across bundle assets; source deletion guards use selected revision references.
- Final API exchange events include mocks/early route-policy responses and honor resolved privacy,
  fail-closed unresolved privacy and 5,000-character limits. Metrics events remain payload-free.
- Native Event Details drawer supports event navigation, copying and keyboard dismissal.
- Local Docker Loki/Grafana provisioning, generated ignored credentials, native structured export,
  Docker hostname choice, LogQL filtering and retained volumes are documented.
- Public deployment guidance removes table/projection implementation details and public version
  guidance removes maintainer-only release tooling. No supported release or new runtime guarantee is declared.

Source inspected: RevisionManagementService, PolicyEditGuard, BundleAssetReferences, revision
controllers, ApiTraceSnapshot, GatewayRequestHandler, TraceViewer, .env.example and conf/observability.

Verification for this follow-up: four validator tests passed; navigation/link/anchor/asset/frontmatter/JSON checks and MDX compilation passed across 111 pages; Mintlify reported no broken links. Browser preview confirmed the changed deployment, Loki/logs and trace pages render with their new sections and examples. This was documentation verification, not a fresh runtime qualification.

## Independent documentation hosting

The public repository now builds its MDX and `docs.json` navigation into a static HTML site.
Pagefind indexes public article content; the build excludes maintainer notes and source files.
The generated site ships local search and diagram assets and supports an optional hosting prefix.
`README.md` documents build, preview, static hosting and search troubleshooting.

Validation: eight unit/authoring tests, the 111-page content and MDX validators, and generated-site
HTTP integration checks for root and `/wasl-docs` builds. Browser checks covered Loki/Kafka/revision
search, matching section links, pagination, keyboard controls, mobile navigation and diagrams.
This qualifies the documentation build; it does not qualify application runtime behavior.

## Flow JS, adapter, policy, and fleet documentation expansion (2026-10-05)

Added six public pages: Flow JS adapter recipes, JDBC, Kafka, Redis, a policy configuration
walkthrough, and the complete policy configuration reference. Expanded the Flow JS binding guide
and fleet operations guide. Connected the new guides through section overviews and navigation.

Source reviewed: FlowEngine, AdapterBinding, HttpBinding, FlowRequestBinding, FlowResponseBinding,
FlowModuleLoader, plugin configuration/secret resolution, JdbcAdapter, KafkaAdapter, RedisAdapter,
policy-catalog.json, JSONSchemaValidationPolicy, policy configuration validation, policy attachment
resolution, fleet controller/service, runtime enrollment, fleet UI, and bundle fleet variable loading.
The customer guides distinguish Studio tests from deployed verification, JDBC affected-row results,
Kafka ACK/offset commit boundaries, Redis SET/EXPIRE separation, optional-cache recovery, and
non-atomic database-to-event workflows. They do not imply npm clients run inside Flow JS.

Policy field tables and templates are generated from the checked-in maintainer snapshot. The
public reference includes supported stages, dependencies, conditional stage restrictions, aliases,
and compatibility wrappers. Corrected the earlier unsupported JSON Schema example and blanket
API-key enforceProductPlan instruction. Documented partial schema keyword support, reserved
post.client and mTLS revocation behavior, and response-hook/privacy boundaries. Fleet guidance
includes registration tokens, logical profile names, rollout evidence, promotion, draining, and
retirement. Workbench variables are not presented as automatic Flow env injection.

Validation: all 18 authoring/example unit tests passed. JavaScript is extracted from the actual
published guides and tested using fixture bindings for valid/invalid inputs, empty and missing
rows, Kafka result envelopes and failures, Redis operations, optional cache failures, required
database failures, and database-to-event behavior. The generated reference matches all 26 types
and their fields/templates in the snapshot. Navigation, links, anchors, assets, icons, JSON syntax,
and MDX compilation passed for 117 pages. Root and /wasl-docs HTTP site integration checks passed;
Pagefind indexes all 117 public pages and excludes maintainer notes. Browser review verified
JDBC search/deep links, copying the SQL script, combined adapter recipes, the policy walkthrough
and all policy tables, direct policy navigation, and fleet guide rendering without console errors.

These checks verify documentation rendering and example logic. They do not claim live backend
connectivity, plugin qualification, runtime enrollment, or production deployment verification.


## AE-3 Studio identity lifecycle increment (2026-10-07)

Reviewed the 16 tenancy-profile pages against TenantService, AuthService, SessionService,
UserService, PreAuthTokenService and the existing Studio auth/session/user controllers. Updated
four guides to describe current DB-derived authority, inactive-tenant denial, atomic cookie
rotation, lifecycle purges/rollback and session expiry. Traffic OAuth/OIDC is explicitly distinct
from unshipped human SSO. The remaining 12 guides retain valid runtime/policy/audit boundaries.
Added engine authentication service watches with actual computed source fingerprints.

The source regression lane includes real PostgreSQL stale-grant, tenant/account lifecycle,
concurrent replay, SQL-failure rollback and DB-timezone tests. These guides do not claim complete
serialization of in-flight login/revocation, IdP qualification or GA closure. AE-2 deferral changes
sequencing only. Validation is recorded in the source AE-3 lifecycle report.


## AE-3 Studio OIDC Preview (2026-10-07)

Reviewed source commit `48f408a8892f4e94359180d73af732f8437749a7`, based on the credential-generation increment `c9e92f06`.
Reviewed the OIDC config/client/store/controller, auth facade and proof/session admission/validation,
current grants and generation checks, login/user-management UI, tab proof handling and migration
109. Reviewed all tenancy/database-linked pages and navigation, environment and production
references, then searched published guides for outdated human-federation and session-lifetime claims.

Added Studio organization sign-in as a bounded Preview. Updated authentication, tenant lifecycle,
traffic-provider separation, production, egress and migration guidance. The guides require explicit
issuer/subject links to ordinary existing users, retain local platform-admin recovery and default
ordinary-password denial, and document local-only logout, bounded expiry and absence of automatic
IdP deprovisioning, SCIM, Portal federation or enterprise MFA qualification. Migration 109 is required
even with SSO disabled; rollback preserves local credentials while removing federated credentials.

Recorded actual source/content digests together for seven affected profiles: platform, setup,
studio, tenancy, logs, audit and database. Broader platform/setup/log watches changed only through
optional OIDC environment comments; navigation adds the callback page and startup registers the
bounded controller. Existing traffic/runtime/log-export and audit-delivery contracts are retained.
Unchanged implementation profiles were not reset. Final logout proof-storage cleanup is reflected
in the tenancy fingerprint and verified by the final source UI tests/build.

Validation: 30 documentation tests, one built-site integration test, content/MDX/navigation/link/icon
checks and source alignment for 168 pages passed. Product evidence is in the source report
`docs/testing/API_INTEGRATION_AE3_STUDIO_OIDC_2026-10-07.md`: local Docker Keycloak, PostgreSQL,
backend/UI/HTTP tests and browser control on 5137. The HTTP role lane uses a SQL-stamped fixture;
browser code exchange is real. Forced stored expiry is not a timed one-hour test. These guides do
not claim exact release-image, deployed perimeter, enterprise IdP/MFA or independent assessment.
AE-2 remains deferred and AE-3 remains open.


## AE-3 provider-session logout and local MFA (2026-10-08)

Reviewed final OIDC client/controller/provider-session store, auth proof/session binding and current
identity/generation checks, migration 110 up/down, fresh consolidated schema and verifier. Reviewed
tenancy/database-related guides and environment, setup, navigation, production, security and audit
references. Customer guidance now requires signed ID-token SID and advertised session-scoped
back-channel support, describes exact public token authority, bounded parsing, fresh trusted JWKS,
selective revocation and late-insert denial. First upgrade invalidates legacy untracked SSO credentials
and preserves local credentials/links; coordinated rollback remains explicit.

Local Keycloak 26.8.0 password/TOTP and exact essential ACR `mfa`, invalid OTP denial, real admin logout,
next-validation browser denial and fresh-session recovery are qualified. IdP disable alone remains
insufficient. Wasl sign-out is still local-only. Delivery outage, DB capacity/tombstone retention,
production TLS/load and broader IdP/MFA, Portal/SCIM/RP logout remain explicit limits. Logout audit
reuses the existing best-effort/durable writer; no new transactional audit guarantee is implied.
Traffic policies, adapters, Portal credentials, runtime ports and logging/export contracts are
unchanged. Manifest reviews record actual content/source fingerprints after this semantic review,
including the new110 fragments. Internal evidence:
`docs/testing/API_INTEGRATION_AE3_BACKCHANNEL_2026-10-07.md`.

Reviewed committed Wasl source `02e0f76fb56036226a3c0c131fdc1e36bfa0da6d`; actual fingerprints recorded for platform, setup,
Studio, tenancy, logs, audit and database profiles. All other profiles are preserved.

Final checks passed: 30 documentation unit tests, validation/build of168 public pages, the static-site
integration check for every page/anchor/local asset, and `check-user-docs.sh` against the committed
Wasl source. The initial content-review test correctly reported pending guide fingerprints; the
final run passed after recording the actual semantically reviewed digests. Source/evidence scans
found no fixture secrets. No customer-site publishing was requested or performed.

## Preserved earlier checkout review

The following notes were preserved from pending checkout commit `8c1d828`. They record the
earlier documentation work; current page/source review is tracked in `implementation-audit.json`.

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

## Studio screenshot review — 2026-10-06

Added 25 actual Studio JPEG captures beside task instructions in 30 navigation-approved guides.
Captured current packaged UI from Wasl commit e151315690cd5d02fb16cb7c98bf7abd343a3248
(the merged trace workspace implementation), using existing synthetic examples and empty forms.
Canvas screenshots come from the saved normalize-customer demo Flow in the bundle workspace,
not the development lab. The original connected tracing diagram is retained.

Reviewed saved images for framing, readable content, settled rendering, credentials, private keys,
personal contacts, internal schema/SQL details and returned customer data. Failed crops were discarded.
The capture manifest records image digests, public uses, source fingerprints and the review state.
Updated only the content digests of the 30 illustrated guides; existing implementation source
fingerprints and semantic qualification remain unchanged. No generated policy references were edited.

Screenshots cover Studio orientation, revisions, Flow JS bindings, Canvas mapping/testing, plugins,
JDBC setup, policies, fleets, targets, products/operation grants, managed Portals, AI/Event/Worker/MCP
workspaces, API metrics, alerts, tracing, identity providers, secrets and certificates. Captions
explain state and completion boundaries rather than treating setup forms as proof of runtime success.

Verification: all 189 pages validate and compile; 49 tests pass; complete static HTTP checks pass at
both root and /wasl-docs hosting prefixes, including JPEG MIME/signature checks and exclusion of
maintainer metadata. Both implementation and screenshot source-drift checks pass against this Wasl
checkout. Browser review verifies the Canvas/JDBC figures load with captions, and the full-size
Canvas link opens the original image. No bundle assets, deployments, credentials, role grants or
runtime settings were changed to collect these captures.


## PR integration review, 2026-10-12

Committed Portal notice guidance as `c26b517`, then merged documentation main `1803efc`.
Resolved fourteen text/provenance conflicts by retaining current AE-1–AE-7 runtime, role,
revision, fleet, consumer, recovery and Preview contracts together with newer task guides,
site rendering, walkthroughs and images. Preserved main's retirement of the maintainer
public-content checklist from public navigation. Target binding instructions retain the
current Design → Targets → Manage → Edit binding workflow; Studio target tests are not
runtime/fleet execution evidence.

Reviewed the three imported source profiles that drifted (connector-details, lifecycle-ui,
worker-authoring) against Wasl `e0974a8f`. Added SOAP provider/WSDL support boundaries,
unknown-write reconciliation/shared retry guidance and execution-role/conflict recovery
to their affected tasks. Reviewed merged content before recording its page digests.
Other source watches were preserved; no blanket source-fingerprint reset was performed.

Native current-build review used owned disposable Studio/Gateway/Worker dependencies and
synthetic viewer/admin identities. Refreshed eight changed screenshots after visual and
public-content review. Retained the valid existing Execution Log image after comparing
current controls/UTC rows/expansion/Details and instructions, preserving its original capture
provenance and recording a separate current review. The poorly framed replacement was
discarded. The provider form stayed empty and was cancelled; no provider was created.
Viewer/admin sessions were logged out, the temporary tab closed and developer tab preserved.
The harness passes 61 assertions and five browser journeys; owned containers/processes,
private fixture directory and browser handoff are verified absent.

Final documentation validation: 49 tests, 190 compiled/served pages, complete root and
`/wasl-docs` static-site checks, implementation source watches and all 25 screenshot checks
pass. This merge preparation is separate from the earlier 168-page AE-7 notice receipt.
Those earlier source/artifact/test receipts remain historical evidence of the recorded build.
No customer hosting/publishing was performed.

Additional native usability observations for subsequent qualification: the viewer bundle
inventory exposes create/import entry points, and the read-only Canvas shows dim node text
and white branch controls. Inventory submission was not exercised in this review; no
authorization bypass is claimed. Reproduce and qualify these controls/contrast before
closing the independent/manual AE-7 gates.


## PR #245 CI recovery review (2026-10-12)

Reviewed the source diff and the affected authentication, AI result/feedback, Worker dispatch,
connector catalog and release/support guides. OAuth input validation moves before dependency
lookups; consent POST still requires a session and its existing proof. JWKS fixture injection
retains the shared production resolver/cache and changes no customer settings or JWT acceptance
rule. AI background dispatch now checks the AI Gateway fleet type and tenant; ordinary Flow work
still checks Worker fleets. The jobs guide records the matching fleet/capability/control settings.

The connector matrix now includes the already shipped signed SOAP Preview envelope template
(12 installable: 3 Production, 8 Beta, 1 Preview), preserving WSDL/WS-Security/attachment limits.
The root dependency and standalone candidate patches add no endpoints, ports or schema changes.
Reviewed the broad platform/setup source-watch associations against this dependency-only change;
the existing installation, wire, auth and lifecycle contracts remain accurate. Candidate security
updates are explicitly distinguished from unchanged immutable signed Marketplace archives.
Historical release receipts and screenshots are retained as historical evidence. No review
acknowledgment substitutes for the fresh Java, connector, runtime or vulnerability checks.


## API policy browser qualification — 2026-10-15

Reviewed the policies profile against the local changes based on Wasl `996ba8bc`.
The 45 associated guides retain their runtime field types, defaults, supported stages,
identity/placement boundaries and revision lifecycle: this change corrects form presentation
and normalization, without modifying the backend catalog or policy execution. Reviewed the
string-list fields against the catalog, object/rules editors, response attachment selection,
configuration/tutorial steps, and generated policy reference contract. Updated configuration
and header guides for newline lists and object maps; documented supported-stage fallback.
Threat protection's SQL/XSS status is 400 in the implementation and fresh deployed browser
responses; corrected the internal 403 claim and clarified customer threat/schema status guidance.

Browser acceptance uses three synthetic local APIs; this is not qualification of all 26 types,
HA counters, external identity providers, targets, or production capacity. Validation results
are recorded in the matching Wasl browser acceptance report.

The live CORS probe also exposed an authoring omission: API method choices omitted OPTIONS,
while GatewayRequestHandler routes strictly by method before policies. Added OPTIONS to the
method selector, documented an explicit preflight operation with a static 405 fallback, and
retained actual-operation authentication. Reviewed api and gateway-walkthroughs associations
against this selector-only change; existing Flow/proxy/mock, fleet and identity boundaries
remain unchanged. No automatic method fallback or unauthenticated business dispatch was added.

Final checks: 895 Studio tests, 24 deployed HTTP acceptance cases plus two fallback/cleanup
checks, 56 documentation tests, 193-page validation/compilation, static-site HTTP checks,
and implementation fingerprint checks pass. The optional current-source screenshot audit
still reports ten historical captures with pre-existing drift, including the policy editor;
those image watches were not reset. See the source acceptance report for the initial-load
API-form edit-token race, local-only qualification and revoked test credential receipts.


## Initial API form loading follow-up — 2026-10-15

Reviewed APIEditModal and the api/gateway-walkthroughs source associations for the initial-load
form fix. Create API now waits for the first matching revision context without clearing typed
fields. It does not adopt a token from another bundle/revision or replace a captured token on
refresh; existing stale-edit recovery and sealed-revision contracts remain in place. Updated
build/bundles-apis for the loading/readiness behavior and failure recovery. No gateway execution,
API method, placement, credential, or runtime policy behavior changed in this follow-up.

Follow-up validation passed: 900 Studio tests (143 files), 22 focused tests, production UI build,
Maven packaging, 56 documentation tests, 193-page validation/compilation and static-site HTTP
checks. Controlled browser loading reproduced the pre-fix 428, then verified disabled Save,
preserved fields, automatic readiness, a successful 201 save and persistence after reload.


## Policy editor guidance — 2026-10-15

Reviewed the policy editor against Wasl main `61890a27`. The editor now presents existing catalog
help inline, adds explicit JSON formatting, links validation issues to their fields, and shows
configuration-dependent allowed stages from the existing store contract. Configurations with editor-detected errors
cannot be previewed/copied; drafts remain intact and portable JSON omits `_edit` while save still
uses the captured token. Reviewed the policies profile: execution, stages, configuration types,
defaults, identity and attachment boundaries are unchanged. Updated the configuration guide;
existing per-policy examples and reference pages remain accurate.


## Guided policy fields — 2026-10-15

Reviewed guided header set/rename rows and ordered masking rule cards against the current source.
Updated configuration, header-transform and validation/threat guides for case-insensitive header
validation, direct Java regex entry, rule order, omitted default versus explicit empty replacement,
read-only access and lossless JSON fallback. Added watches for the structured component, helper
and policy store. Runtime types, pattern definitions, stages, attachments and execution are unchanged.

Correctness review before PR creation confirmed header validation and built-in masking defaults
against their Java policies, checked JSON preservation and read-only/save-token boundaries, and
clarified that server-only validation (such as Java regex syntax) runs on Save. No blocking code
issues were found.


## F-17 / F-15 and preceding UI clarifications — 2026-10-23

Reviewed F-17/F-15 changed guide sections against the working-tree implementation based on 33f9bcbe: send-only 502/504 classification, unchanged pre-send/Flow-ceiling handling, unknown-write reconciliation, preserved JS catch names, standard default policy envelope and retained custom bodies. Real Graal/listener regressions and Studio UI 401/502/504 checks pass. Existing broad profiles retain their prior fingerprints; this bounded review does not acknowledge unrelated drift.

Reviewed the 429a78b documentation additions against 33f9bcbe source: sole-target preselection only for new APIs, preserved existing targets and show-on-focus selector, sidebar footer docs assistant, blank/zero REST quota meaning and explicit zero Portal label. Existing broad profile fingerprints are intentionally retained; no general Studio/Portal requalification or unrelated source-drift clearance is claimed.

The six changed page content digests are explicitly reviewed. Broad source profiles still report pre-existing drift across other work; their fingerprints have not been reset. The runtime profile records the qualified source bytes based on Wasl `33f9bcbe`; the user subsequently authorized the commit with the historical audit backlog retained.

Additional API reference review records the default error envelope and send-only status mapping. Five newly drifted source/profile entries were reviewed against HEAD and refreshed; their diffs affect response classification/serialization only. Quota admission, attribution and Portal request diagnostics contracts remain unchanged. The remaining broad drift was already present at source HEAD 33f9bcbe.

The remaining 97 pre-existing source/profile audit entries are tracked individually in the Wasl repository at `docs/plans/DOCUMENTATION_AUDIT_BACKLOG_2026-10-23.md` (80 distinct watched paths, 31 profiles, 192 mapped pages). These are review associations, not 97 proven defects. The user explicitly accepted this separate backlog for the qualified F-17/F-15 commit; the full audit remains nonzero until those reviews are completed.

Qualified runtime source committed as Wasl `3517d9d4`; the bounded runtime review profile references that commit.

## Implementation backlog review (2026-10-23)

Closed the 97 outstanding source/profile drift entries across 31 profiles against application
commit `3517d9d45a23f0d70f50b93ce1154d0b15bc9453`, after source-diff review and updates to 24 customer
guides. See [the per-profile review record](implementation-backlog-review-2026-10-23.md) for previous
baselines, exact affected source paths, decisions and verification. Other profile and screenshot
provenance remains unchanged. The implementation check passes all 193 pages; 56 tests and the
generated-site test pass. The separate source-aware screenshot audit still identifies 23 older
captures, so this closure does not assert current screenshot freshness or new runtime qualification.

## 2026-10-23 screenshot follow-up

Freshly recaptured and visually reviewed all 25 registered Studio screenshots, corrected their captions and dimensions, then recorded image and current UI source fingerprints. This resolves the separate screenshot backlog (initially undercounted as 23). See [capture evidence](screenshot-recapture-2026-10-23.md). Only affected figure-page digests were advanced after caption review; implementation profiles were unchanged by this image refresh.

## 2026-10-23 credential privacy and rollout polling

Reviewed the bounded working changes over application 3517d9d4: new Portal keys omit personal claims while stored metadata and hash-based credential lifecycle remain unchanged. Updated security/credentials. Reviewed single-flight deployment polling and unchanged intent/revision fences; updated build/deployments and added its exact component watch. Existing keys are not rewritten. This is source and automated regression evidence; fresh browser issuance and live redeployment qualification remain separate.


### 2026-10-23 — revision save outcome notifications

Reviewed SaveRevisionModal and BundleDetails: the modal owns the final notification; the parent
only refreshes revisions/bundle data. Revision-only and revision-plus-API success each show one
message. A pending API failure reports partial completion without a success toast. Updated
build/deployments. Reviewed affected profile guidance for revision creation and recovery; no
navigation, revision immutability, deployment, API lifecycle or gateway workflow changes.


### 2026-10-23 — final Studio/Portal polish review

Reviewed application commit `372ca69a`: blank new tester bodies, GET/HEAD query-tab defaults,
retained explicit/saved inputs, styled template-import chooser, compact credential-card layout,
operation-count grammar and immediate onboarding steps. Updated build/testing-debugging; Portal
import and credential instructions remain accurate. Affected profile commit references now point
to the reviewed application commit. Final combined regressions pass 82 Studio and 16 Portal tests;
193-page implementation coverage matches. Existing production builds and 56 documentation tests
plus static build/site integration pass. Live Studio checks and isolated synthetic Portal layout
checks are recorded separately in the application qualification report; unavailable QA login
credentials still limit live blank-name greeting and authenticated Portal qualification.


### 2026-10-23 — live concurrent API save recovery

Against application 372ca69a, a draft API form left open while another Studio tab deployed its
revision received POLICY_EDIT_STALE and retained its values. The combined SaveRevisionModal
path was not reached; its component tests are not live workflow evidence. Corrected
build/deployments to describe copying pending values, reloading/comparing source, creating a
new Draft, and saving the API separately. The synthetic recovery API persisted after a full
browser reload; the rejected API was absent from the sealed source revision. No production
code or concurrency guard changed. At this checkpoint the qualification report preserved the combined-path gap; the follow-up below closes it.


### 2026-10-23 — combined API recovery payload and partial failure

Reviewed application 4bb27ee0: APIEditModal, SaveRevisionModal and BundleDetails recovery path.
Normal initialization can read editable lifecycle state before a concurrent seal, then read the
fresh sealed token. Immutable-save recovery is therefore retained. Recovery now carries the
normalized API payload and original create/update operation. Partial API failure retains the
pending payload and original new-draft token for retry without allocating another revision;
only full success closes automatically and emits saved. Updated build/deployments to distinguish
stale-edit manual recovery from this two-operation dialog and document retry/discard/reload limits.
Browser qualification and automated results are tracked in the application release report.

Live browser follow-through: a paused synthetic assets read plus deployment in a second tab reached immutable recovery without bypassing concurrency checks. Fixed-build create recovery retained a normalized HTTP-contract header; a blocked API request left revision 6 and retry saved into that same revision. Update recovery renamed the route in revision 7 without duplicating it. Reloads verified persistence. Reviewed the mapped studio, bundles, API, API-lifecycle, walkthrough and release-UI profiles: the shared-file delta is limited to recovery payload handling and removal of pending-data logging. Navigation, ordinary API authoring, runtime/API reference, lifecycle, and tutorial contracts remain unchanged; the linked deployment guide carries the recovery detail.


### 2026-10-23 — narrow Portal fixture and import count labels

Reviewed application ab29a149 (PortalRequestCollections.vue import-count wording): import preview now says template/variable for one and templates/variables otherwise.
Reviewed publish/portal saved request import guidance and the mapped operations/database
and operations/deployment-upgrades migration-117 guidance. No instruction changes are
needed: file selection, preview/confirm, workspace limits, persistence and migration
requirements are unchanged. The source fingerprint and review provenance reference that committed label fix.

The application qualification report contains labelled 427 × 952 fixture screenshots for
credential cards, API/OAuth forms, blank credential-name validation, valid import preview
and invalid-file feedback. Synthetic reads and blocked writes mean these are visual/client
validation checks only. Real authenticated issuance, import persistence and blank-name
account greeting remain unqualified.


### 2026-10-24 — live connector setup and Canvas recovery

Reviewed live JDBC/Canvas setup findings AE7-U41/U42 against mapped Canvas and plugin guides. Documented names-only tenant/fleet metadata and preserved administrator config/history/test gates, readable schema titles/password masking, credential correction and Studio-vs-runtime test boundary. Other mapped runtime/signing/adapter contract pages need no wording changes. Exact packaged evidence: WASL docs/testing/INTEGRATION_SETUP_LIVE_2026-10-24.md.

Reviewed names-only endpoint/service isolation and the Canvas client, plus schema normalization.
Changed guides: build/flow-canvas, plugins/marketplace, plugins/jdbc, plugins/adapter-sdk.
The remaining mapped pages retain their runtime helper, setup, trust, lifecycle and support contracts;
none grants developers configuration read access. Explicit global-scope metadata remains
platform-admin-only. Live evidence uses shipped signed JDBC 0.1.0 and local PostgreSQL, with 3
browser tests and 23 harness assertions; it does not promote production/GA or deployed runtime support.
Added source watches for schema normalization and the plugin API client. Only reviewed source
entries were refreshed; prior unrelated fingerprints were preserved.


### 2026-10-24 — deployed JDBC and Canvas recovery

Reviewed real deployed JDBC/condition-loop qualification: one signed-JDBC API Gateway and Worker, UI credential correction and revision-2 deployment, unchanged active revision before deployment, fresh admitted revision and replay pinned to original source. Added Return to flow release handoff and explicit fresh-job versus replay instructions; documented per-runtime credential refresh. No product semantics or support-maturity changes. Evidence: WASL docs/testing/INTEGRATION_SETUP_DEPLOYED_2026-10-24.md.

Reviewed build/flow-canvas, tutorials/worker-jdbc, operations/worker-schedules and plugins/jdbc
against the existing header/Canvas actions, Worker admission/replay and connector refresh contracts.
Three browser tests and 26 harness assertions pass; trace events identify separate iterations and
revision 2 on both runtimes. Raw array versus Worker result.value is preserved. The original Worker
replay deliberately fails again on revision 1; it is not claimed as a recovered job. Shared local files,
loopback PostgreSQL, read-only SQL and explicit runtime restart bound the evidence. No runtime source
changed and no implementation fingerprints were reset for this documentation follow-up.


### 2026-10-29 — AI/MCP P2 correctness and measurable SLOs

Reviewed the serving-fleet catalog descriptor, safe MCP sample generation, OpenAI Decisions answer
validation and metered withholding, exact Origin policy, and MCP request/phase instrumentation.
Updated api-reference/ai/responses, api-reference/mcp/served-tools, gateways/mcp, publish/portal,
reference/environment and release-notes. Reviewed mapped platform, publication, AI, MCP and Portal
workflow pages: other runtime ports, authentication credentials, source-fleet execution, Products/
Apps/Plans, Preview and one-replica Helm limits are unchanged. New origin enforcement and measured
latency boundaries are explicit. No real provider or production SLO claim is added.

P2 documentation follow-up: reviewed setup/install and command-line MCP quickstart, environment settings, and log/alert boundaries. Added the browser-origin setup note and a link to per-fleet MCP phase metrics. General install, port, identity and structured log-export contracts are unchanged.


## 2026-10-29 API/integration audit code closure

Reviewed the AGI-01–10 implementation deltas and tests: trusted API-key transport provenance,
query telemetry redaction, scoped adapter/inline breakers and diagnostic metrics, metadata denial,
terminal/uncertain adapter failures, server-resolved public REST endpoints and approved Portal
forwarding, compilable SDK samples, trace/catalog/bootstrap request races, and current draft/sealed
revision and registered-policy guidance. Updated six customer guides in this change.

Reviewed the new validating DNS transports and their affected call sites: API/Worker target pools,
OAuth/JWKS/introspection/OIDC/discovery, AI provider/callback, MCP registry/metadata/Responses/A2A,
internal MCP delegation/token exchange, built-in secret-provider HTTP and Portal tester. Documented
original TLS identity, direct connections, no redirects/automatic retries, streaming/cancellation,
32 MiB buffered bridge request limit, pool bounds, internal virtual Host routing, and approved
private-network semantics. Preserved typed configuration grants/cutover and trusted extension limits.

The changed watched profiles are acknowledged for these deltas only. Mapped setup/identity,
publication/contracts, consumer attribution, deployment and worker-authoring pages retain their
existing behavior beyond the changes described above. No runtime port, migration, inbound grant,
provider feature, release approval, exact-once guarantee or production support label is added.
The source audit retains 396 passing Java regressions, 90 Portal JS checks and a mounted Studio
trace race test. Production Java 25, customer IdP, capacity/recovery and external assessment remain
separate evidence. No blanket fingerprint reset or unrelated profile acknowledgement is used.

## Event and Worker policy workspace increment — 2026-11-07

Reviewed the Event/Worker source commit `2cc1650b` (base `76f4a4d3`) for the bounded
`event-worker-policy-workspaces` profile. Event Develop authoring maps named cards to the existing
quota/schema/redaction fields, preserves other native keys and detached settings, and shows the
additional legacy static-key check as source-only. Mode Off/Observe and managed App/Plan admission
remain unchanged. Published saves retain affected-fleet review and optimistic concurrency.

Worker Policies exposes the existing per-outbound-call stages and one-save attachment service;
it adds no job admission/completion hooks. Guided creation follows the existing specialist-policy
bundle boundary; JSON Assign Message remains available, with Header Transformation for headers.
Schedules, placement/history and replay use the shared right drawer. Exact revision/fleet links,
return navigation, offline unchanged Event handoffs and dirty-draft handling were exercised in
local Studio. No live Event messages, Worker jobs or replays were started.

The Worker schedule screenshot is a new raw JPEG from the current UI, visually reviewed: synthetic
Default Tenant data, paused and undeployed, with no credentials or customer payloads. Its provenance
and source fingerprints are recorded in `meta/screenshots.json`. The four updated guides explain
what is authored versus what requires deployment/runtime verification. Broader pre-existing source
drift is intentionally not acknowledged by this bounded review.
