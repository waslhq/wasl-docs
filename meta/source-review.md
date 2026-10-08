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
