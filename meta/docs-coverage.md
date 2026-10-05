# Wasl public documentation coverage

This maintainer-facing matrix keeps the public site aligned with the parent Wasl repository. A row
is **implemented** when the public guide exists in this repository and its behavior was checked
against the listed source. **Preview** means the source exposes the surface but operators should
expect qualification or topology limits. **Deferred** means the source is not stable enough for a
task guide yet; the public site should link to the boundary without inventing behavior.

The source references are repository-relative names, not links to private files. Re-audit a row when
the corresponding source document, controller, or runtime contract changes.

| Capability | Public page(s) | Status | Source reviewed |
| --- | --- | --- | --- |
| Platform model, control/data plane, tenants, fleets | [Platform model](../concepts/platform-model), [fleets and tenancy](../concepts/fleets-tenancy) | Implemented | `AGENTS.md`; `docs/architecture/PLATFORM_ARCHITECTURE_OVERVIEW.md`; `docs/architecture/CONFIGURATION_LAYERING_GUIDE.md`; `studio-control/.../FleetController.java` |
| HTTP API build and publish journey | [Build and publish an HTTP API](../tutorials/http-api) | Implemented | `docs/architecture/REVISION_ARCHITECTURE.md`; `docs/architecture/TARGET_SERVER_ARCHITECTURE.md`; `studio-control/.../BundleController.java`; `.../DeploymentController.java`; `.../PortalManagementController.java` |
| Bundles, APIs, revisions, imports, proxies, mocks | [Bundles and APIs](../build/bundles-apis); [OpenAPI import](../build/openapi-import) | Implemented | `docs/architecture/API_BUNDLE_YAML_ONLY_DESIGN.md`; `docs/architecture/OPENAPI_IMPORT_GUIDE.md`; `studio-control/.../OpenApiImportController.java`; `.../ImportOpenApiModal.vue` |
| Flow(JS) runtime | [Flow(JS) guide](../build/flow-js) | Implemented | `docs/flows/FLOW_JS_RUNTIME_GUIDE.md`; `docs/flows/FLOW_DEVELOPER_EXPERIENCE_GUIDE.md`; `engine/.../SimpleFlowEngine.java`; `.../GatewayRouter.java` |
| Target servers and fleet bindings | [Target servers](../build/target-servers) | Implemented | `docs/architecture/TARGET_SERVER_ARCHITECTURE.md`; `docs/architecture/CONFIGURATION_LAYERING_GUIDE.md`; `studio-control/.../TargetServerController.java`; `.../BundleTargetController.java` |
| Preflight, deploy, promote, rollback, undeploy | [Deployments](../build/deployments) | Implemented | `docs/architecture/REVISION_ARCHITECTURE.md`; `studio-control/.../DeploymentController.java`; `.../RuntimeDeploymentController.java` |
| AI governance and AI application journey | [AI application journey](../tutorials/ai-application); [AI governance](../governance/ai-governance) | Implemented / Preview by provider | `docs/architecture/AI_GATEWAY_ARCHITECTURE.md`; `docs/security/AI_GUARDRAIL_POLICY.md`; `studio-control/.../AiSystemRegistryService.java`; `.../AiEvaluationController.java` |
| MCP served tools journey | [Publish MCP tools](../tutorials/mcp-served); [MCP Gateway](../gateways/mcp) | Preview | `docs/operations/MCP_USER_GUIDE.md`; `docs/security/MCP_GOVERNANCE_MODEL.md`; `engine/.../McpProtocolHandler.java`; `studio-control/.../McpBindingCatalogService.java` |
| MCP external egress journey | [Govern an external MCP server](../tutorials/mcp-external) | Preview | `docs/architecture/MCP_OVERLAY_ARCHITECTURE_ADR.md`; `docs/operations/MCP_GATEWAY_OPERATIONS_GUIDE.md`; `engine/.../McpEgressProxy.java`; `studio-control/.../McpManagementService.java` |
| Event and Worker journey | [Event to Worker](../tutorials/event-worker) | Implemented with runtime-specific boundaries | `docs/architecture/EVENT_GATEWAY_DESIGN.md`; `docs/architecture/WORKER_RUNTIME_DESIGN.md`; `studio-control/.../eventgateway/*Service.java`; `.../ListenerController.java` |
| Policy model, stages, sets, ordering | [Policy model](../policies/model); [Policy catalog](../policies/catalog) | Implemented | `docs/policies/README.md`; `docs/policies/policy-sets.md`; `policies/.../PolicyEngine.java`; `policies/.../PolicyStages.java` |
| Authentication policies | [Authentication policies](../policies/authentication); [identity providers](../security/identity-providers) | Implemented | `docs/policies/auth/*.md`; `policies/.../{ApiKeyPolicy,JwtPolicy,OAuth2Policy,MtlsPolicy}.java` |
| Rate limits, quotas, traffic resilience | [Limits and resilience](../policies/limits-resilience) | Implemented | `docs/policies/rate-limiting/*.md`; `docs/policies/traffic/*.md`; `policies/.../ratelimit/*Policy.java`; `.../traffic/*Policy.java` |
| Security validation and threat protection | [Validation and threat protection](../policies/validation-threat) | Implemented | `docs/policies/security/*.md`; `policies/.../security/*Policy.java` |
| Products, Plans, Apps, subscriptions, credentials | [Publish and consume](../publish); [Entitlement resolution](../publish/entitlements) | Implemented | `docs/architecture/PORTAL_TENANT_MODEL_GUIDE.md`; `studio-control/.../PortalManagementService.java`; `portal/.../PortalServer.java` |
| Developer Portal and OAuth authorization server | [Developer Portal](../publish/portal) | Implemented | `docs/user-guides/portal/*`; `portal/.../PortalServer.java`; `studio-control/.../PortalIntegrationService.java` |
| Plugins and marketplace | [Plugins and marketplace](../plugins/marketplace); [plugin architecture](../plugins/architecture) | Implemented | `docs/integrations/PLUGIN_MARKETPLACE_OPERATIONS_GUIDE.md`; `docs/integrations/PLUGIN_REGISTRY_GOVERNANCE.md`; `studio-control/.../PluginController.java`; `.../MarketplaceCatalogService.java` |
| Adapter SDK/TCK | [Adapter author guide](../plugins/adapter-sdk) | Implemented for contributor workflow | `docs/integrations/ADAPTER_DEVELOPMENT_GUIDE.md`; `docs/integrations/ADAPTER_SDK_COMPATIBILITY_POLICY.md`; `adapter-sdk`; `adapter-tck` |
| Built-in adapters and declarative connectors | [Adapter catalog](../plugins/adapters) | Implemented with maturity labels | `docs/integrations/CONNECTOR_MATURITY.md`; `docs/integrations/*_ADAPTER_GUIDE.md`; `docs/integrations/DECLARATIVE_CONNECTOR_GUIDE.md` |
| Tenant RBAC and identity | [Tenant RBAC](../security/tenant-rbac); [identity providers](../security/identity-providers) | Implemented | `docs/architecture/MULTI_TENANT_RBAC_GUIDE.md`; `studio-control/.../AuthController.java`; `.../TenantController.java`; `core/.../TenantContext.java` |
| API keys, OAuth/JWT, mTLS, secrets, egress | [Credential lifecycle](../security/credentials); [mTLS and certificates](../security/mtls-certificates); [Secrets and rotation](../security/secrets); [Egress controls](../security/egress) | Implemented with explicit limits | `docs/security/SECRET_VAULT_GUIDE.md`; `docs/security/MTLS_WITH_NGINX_DOCKER.md`; `core/.../OAuthEgress.java`; `engine/.../GatewayEgressGuard.java` |
| Audit logs and incident response | [Audit and incident response](../security/audit-incident) | Implemented | `docs/operations/ANALYTICS_AND_OBSERVABILITY.md`; `studio-control/.../AuditLogController.java`; `engine/.../AuditLogService.java` |
| Analytics, traces, logs, alerts, usage | [Analytics](../operations/analytics); [traces](../operations/traces); [logs](../operations/logs-alerts) | Implemented; no SLA implied | `docs/operations/ANALYTICS_AND_OBSERVABILITY.md`; `docs/operations/TRACING_USER_GUIDE.md`; `analytics`; `studio-control/.../AnalyticsController.java` |
| Fleets, runtime registration, clustering, database | [Fleet operations](../operations/fleets); [Database and recovery](../operations/database); [Clustering](../operations/clustering) | Implemented | `docs/operations/FLEETS_GUIDE.md`; `docs/operations/CLUSTERING_HA_GUIDE.md`; `docs/operations/DATABASE_OPERATIONS_GUIDE.md`; `studio-control/.../RuntimeRegistrationController.java` |
| Kubernetes, upgrades, troubleshooting | [Deployment and upgrades](../operations/deployment-upgrades); [Troubleshooting index](../operations/troubleshooting) | Implemented as operational guidance | `docs/operations/KUBERNETES_DEPLOYMENT_GUIDE.md`; `docs/operations/RELEASE_DISTRIBUTION_GUIDE.md`; `docs/user-guides/troubleshooting/*` |
| Stable wire and environment reference | [Wire surfaces](../reference/wire-surfaces); [Environment variables](../reference/environment) | Implemented; unstable internals omitted | `AGENTS.md`; runtime entry points; `docs/architecture/AI_OPENAI_COMPAT_SURFACE.md`; `docs/architecture/MCP_COMPAT_MATRIX.md` |
| Hosted/local search, release license, roadmap | — | Deferred / owner decision | No maintained local-search dependency is currently shipped; `LICENSE` remains an owner-action placeholder; no roadmap promises are public. |

## Added and refreshed task coverage

The earlier task expansion recorded 110 navigable MDX pages. The 13 new pages below closed gaps in the
reader journeys; existing installation, policy model, database operations, AI tutorial, Worker,
consumer contracts, navigation, and troubleshooting pages were also refreshed.

| Area | Pages | Source |
|---|---|---|
| Learning paths | `getting-started/choose-path` | Existing gateway, build, publish, security, and operations guides. |
| Payload mappings | `build/mappings` | `docs/flows/VISUAL_MAPPING_GUIDE.md`; mapping resource/runtime contract. |
| Integration utilities | `build/integration-utilities` | `docs/flows/FLOW_INTEGRATION_UTILITIES.md`. |
| Flow testing | `build/testing-debugging` | `docs/flows/FLOW_TEST_FIXTURES.md`; `FLOW_DEVELOPER_EXPERIENCE_GUIDE.md`; flow test CLI. |
| Policy release and new controls | `policies/lifecycle`, `policies/concurrency-limit`, `policies/header-transform` | Current policy lifecycle implementation and policy registry; development-build boundary retained. |
| AI onboarding and governance | `governance/ai-providers`, `governance/ai-systems` | AI quickstart, provider capability matrix, AI System/evaluation services and current Studio workspaces. |
| AI operations | `operations/ai-investigation` | AI usage/request lifecycle, current investigation views, governance evidence. |
| Consumer journey | `publish/consumer-onboarding` | Portal, Product/Plan, credential, and surface-specific wire contracts. |
| A2A Preview | `gateways/a2a`, `api-reference/a2a/messages` | `A2aGatewayApp`, `A2aMessageHandler`, task store; actual code takes precedence over design aspirations. |

See `meta/source-review.md` for accuracy corrections and verification limits.

## Role journeys

- **Developer:** [HTTP API tutorial](../tutorials/http-api) → [Flow(JS)](../build/flow-js) → [Portal](../publish/portal) → [traces](../operations/traces).
- **Platform operator:** [fleets](../operations/fleets) → [deployments](../build/deployments) → [production safety](../operations/production) → [clustering](../operations/clustering).
- **Security reviewer:** [threat model](../security/threat-model) → [identity providers](../security/identity-providers) → [egress controls](../security/egress) → [audit response](../security/audit-incident).
- **AI governance reviewer:** [AI journey](../tutorials/ai-application) → [AI governance](../governance/ai-governance) → [AI policies](../policies/ai) → [analytics](../operations/analytics).
- **Plugin author:** [plugin architecture](../plugins/architecture) → [Adapter SDK/TCK](../plugins/adapter-sdk) → [marketplace](../plugins/marketplace) → [adapter maturity](../plugins/adapters).
- **API consumer:** [Portal](../publish/portal) → [entitlements](../publish/entitlements) → [gateway guide](../gateways) → [troubleshooting](../operations/troubleshooting).

## Review discipline

When a source behavior is uncertain, leave it out of the public guide and record the omission here.
Do not promote a Preview surface, connector maturity label, or production claim without updating
the source reference and running the full validation suite.

## End-to-end task coverage — 2026-10-03

| User outcome | Public guide | Verification boundary |
| --- | --- | --- |
| Follow the complete lifecycle | `getting-started/integration-lifecycle` | Each stage states its observable completion check and failure path |
| Install cluster infrastructure | `operations/kubernetes` | Documented overlay passes chart lint/render; live cluster installation not performed |
| Connect Kafka, SQL, Redis | `plugins/kafka`, `plugins/jdbc`, `plugins/redis` | Options and result shapes reviewed against source; live backend workflows not performed |
| Export logs | `operations/log-export` | All seven sinks and delivery boundaries reviewed against code |
| Test before and after deployment | `build/testing-debugging` | Explicit Studio/CLI versus gateway ingress distinction |
| Deploy, promote, rollback, retire | `build/deployments` | Serving revision and consumer verification steps |
| Operate and recover | `operations/runbook` | Routine checks, incidents, rotation, replay boundaries, backup/restore, retirement |

Public guide coverage is not a claim of live acceptance testing or support for all backend variants.
Preview and connector support boundaries remain in the corresponding guides.


## Additional user task coverage — 2026-10-03

| Outcome | Added/expanded guidance |
| --- | --- |
| Exact Flow API behavior | `build/flow-reference`: methods, options, return shapes, sandbox/errors, Worker metadata, Canvas helpers |
| Schedule and recover background work | `operations/worker-schedules`: cron/timezone, fleet deployment, overlap, retries, cancellation, DLQ replay, retirement |
| All catalog connectors have task guides | MongoDB, RabbitMQ, object storage/S3, MQTT, OpenSearch, pgvector, AWS SQS/SNS, declarative connector; Beta scope retained |
| Repeatable release testing | `operations/ci-cd`: offline validation, authenticated replay, secret injection, release gates, ingress assertions, promotion/rollback |
| Concrete identity and vault setup | Registered JWKS provider reference, token verification/rotation, external vault profiles, aliases, direct env refs |
| Match installed compatibility | Dated development snapshot, per-surface maturity, installed version inventory |
| First-user sequence | `getting-started/learning-path` plus `examples/orders.flow-tests.json`; protected replay follows credential setup |

All 129 pages compile and pass navigation/link/anchor/JSON checks. New examples pass syntax checks;
the example fixture passes the real CLI's offline parser. These checks do not execute customer
backend, identity-provider, cluster, deployment, or recovery workflows.


## Workspace completeness review — 2026-10-03

| Workspace | Gaps closed in this review |
| --- | --- |
| Design | Complete sidebar-to-task map, bundle resource/reference review, corrected Targets and plugin paths |
| Operate | Enrollment wizard, TTL/identity persistence, heartbeat versus readiness, replacement and retirement, informational Drain limitation, corrected API public health paths |
| Publish | Managed Portal branding/access/catalog/domain setup and retirement; App approval, credential reveal, Plan snapshot changes, revocation verification |
| Analyze | Developer Analysis filters, six report templates, ad-hoc and saved report workflows, bounded parameters and result interpretation |
| Observability | Exact dashboard scopes, missing cost accounting, OAuth Health scope, metric alert/SLA fields, history/acknowledgement, per-API versus global tracing controls |
| Security | User-role boundaries and offboarding verification, certificate import/rotation/attachment, bounded audit queries and best-effort capture, hostname allowlist syntax and DNS checks |

The workspace task guide covers every current sidebar entry with a corresponding user guide.
All 135 pages compile and pass navigation/link/anchor/JSON checks. This is documentation/source
validation and browser preview, not live enrollment, access-control, paging, or certificate qualification.

## Pending checkout reconciliation — 2026-10-06

The reconciled current site contains **188 public pages**: 22 additional task/reference guides and
the author-only checklist moved from public navigation to `meta/`. Earlier counts above describe
historical reviews. All 75 original pending file changes are retained in snapshot commit `8c1d828`.
Shared pages keep the newer merged Flow/Canvas, revision, tracing, and JDBC/Kafka/Redis contracts.

The added connector source profile watches the actual Beta adapter implementations/manifests;
operator UI evidence watches workspace routing, alert/SLA editors, and the registration wizard.
Review records cover all 188 pages. Example fixtures verify direct script syntax, operation sequences,
envelope parsing, acknowledgement identity, and propagation of required connector failures. These
checks do not qualify live backend connectivity or infrastructure.
