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
| Platform model, control/data plane, tenants, fleets | [Platform model](docs/concepts/platform-model), [fleets and tenancy](docs/concepts/fleets-tenancy) | Implemented | `AGENTS.md`; `docs/architecture/PLATFORM_ARCHITECTURE_OVERVIEW.md`; `docs/architecture/CONFIGURATION_LAYERING_GUIDE.md`; `studio-control/.../FleetController.java` |
| HTTP API build and publish journey | [Build and publish an HTTP API](docs/tutorials/http-api) | Implemented | `docs/architecture/REVISION_ARCHITECTURE.md`; `docs/architecture/TARGET_SERVER_ARCHITECTURE.md`; `studio-control/.../BundleController.java`; `.../DeploymentController.java`; `.../PortalManagementController.java` |
| Bundles, APIs, revisions, imports, proxies, mocks | [Bundles and APIs](docs/build/bundles-apis); [OpenAPI import](docs/build/openapi-import) | Implemented | `docs/architecture/API_BUNDLE_YAML_ONLY_DESIGN.md`; `docs/architecture/OPENAPI_IMPORT_GUIDE.md`; `studio-control/.../OpenApiImportController.java`; `.../ImportOpenApiModal.vue` |
| Flow(JS) runtime | [Flow(JS) guide](docs/build/flow-js) | Implemented | `docs/flows/FLOW_JS_RUNTIME_GUIDE.md`; `docs/flows/FLOW_DEVELOPER_EXPERIENCE_GUIDE.md`; `engine/.../SimpleFlowEngine.java`; `.../GatewayRouter.java` |
| Target servers and fleet bindings | [Target servers](docs/build/target-servers) | Implemented | `docs/architecture/TARGET_SERVER_ARCHITECTURE.md`; `docs/architecture/CONFIGURATION_LAYERING_GUIDE.md`; `studio-control/.../TargetServerController.java`; `.../BundleTargetController.java` |
| Preflight, deploy, promote, rollback, undeploy | [Deployments](docs/build/deployments) | Implemented | `docs/architecture/REVISION_ARCHITECTURE.md`; `studio-control/.../DeploymentController.java`; `.../RuntimeDeploymentController.java` |
| AI governance and AI application journey | [AI application journey](docs/tutorials/ai-application); [AI governance](docs/governance/ai-governance) | Implemented / Preview by provider | `docs/architecture/AI_GATEWAY_ARCHITECTURE.md`; `docs/security/AI_GUARDRAIL_POLICY.md`; `studio-control/.../AiSystemRegistryService.java`; `.../AiEvaluationController.java` |
| MCP served tools journey | [Publish MCP tools](docs/tutorials/mcp-served); [MCP Gateway](docs/gateways/mcp) | Preview | `docs/operations/MCP_USER_GUIDE.md`; `docs/security/MCP_GOVERNANCE_MODEL.md`; `engine/.../McpProtocolHandler.java`; `studio-control/.../McpBindingCatalogService.java` |
| MCP external egress journey | [Govern an external MCP server](docs/tutorials/mcp-external) | Preview | `docs/architecture/MCP_OVERLAY_ARCHITECTURE_ADR.md`; `docs/operations/MCP_GATEWAY_OPERATIONS_GUIDE.md`; `engine/.../McpEgressProxy.java`; `studio-control/.../McpManagementService.java` |
| Event and Worker journey | [Event to Worker](docs/tutorials/event-worker) | Implemented with runtime-specific boundaries | `docs/architecture/EVENT_GATEWAY_DESIGN.md`; `docs/architecture/WORKER_RUNTIME_DESIGN.md`; `studio-control/.../eventgateway/*Service.java`; `.../ListenerController.java` |
| Policy model, stages, sets, ordering | [Policy model](docs/policies/model); [Policy catalog](docs/policies/catalog) | Implemented | `docs/policies/README.md`; `docs/policies/policy-sets.md`; `policies/.../PolicyEngine.java`; `policies/.../PolicyStages.java` |
| Authentication policies | [Authentication policies](docs/policies/authentication); [identity providers](docs/security/identity-providers) | Implemented | `docs/policies/auth/*.md`; `policies/.../{ApiKeyPolicy,JwtPolicy,OAuth2Policy,MtlsPolicy}.java` |
| Rate limits, quotas, traffic resilience | [Limits and resilience](docs/policies/limits-resilience) | Implemented | `docs/policies/rate-limiting/*.md`; `docs/policies/traffic/*.md`; `policies/.../ratelimit/*Policy.java`; `.../traffic/*Policy.java` |
| Security validation and threat protection | [Validation and threat protection](docs/policies/validation-threat) | Implemented | `docs/policies/security/*.md`; `policies/.../security/*Policy.java` |
| Products, Plans, Apps, subscriptions, credentials | [Publish and consume](docs/publish); [Entitlement resolution](docs/publish/entitlements) | Implemented | `docs/architecture/PORTAL_TENANT_MODEL_GUIDE.md`; `studio-control/.../PortalManagementService.java`; `portal/.../PortalServer.java` |
| Developer Portal and OAuth authorization server | [Developer Portal](docs/publish/portal) | Implemented | `docs/user-guides/portal/*`; `portal/.../PortalServer.java`; `studio-control/.../PortalIntegrationService.java` |
| Plugins and marketplace | [Plugins and marketplace](docs/plugins/marketplace); [plugin architecture](docs/plugins/architecture) | Implemented | `docs/integrations/PLUGIN_MARKETPLACE_OPERATIONS_GUIDE.md`; `docs/integrations/PLUGIN_REGISTRY_GOVERNANCE.md`; `studio-control/.../PluginController.java`; `.../MarketplaceCatalogService.java` |
| Adapter SDK/TCK | [Adapter author guide](docs/plugins/adapter-sdk) | Implemented for contributor workflow | `docs/integrations/ADAPTER_DEVELOPMENT_GUIDE.md`; `docs/integrations/ADAPTER_SDK_COMPATIBILITY_POLICY.md`; `adapter-sdk`; `adapter-tck` |
| Built-in adapters and declarative connectors | [Adapter catalog](docs/plugins/adapters) | Implemented with maturity labels | `docs/integrations/CONNECTOR_MATURITY.md`; `docs/integrations/*_ADAPTER_GUIDE.md`; `docs/integrations/DECLARATIVE_CONNECTOR_GUIDE.md` |
| Tenant RBAC and identity | [Tenant RBAC](docs/security/tenant-rbac); [identity providers](docs/security/identity-providers) | Implemented | `docs/architecture/MULTI_TENANT_RBAC_GUIDE.md`; `studio-control/.../AuthController.java`; `.../TenantController.java`; `core/.../TenantContext.java` |
| API keys, OAuth/JWT, mTLS, secrets, egress | [Credential lifecycle](docs/security/credentials); [mTLS and certificates](docs/security/mtls-certificates); [Secrets and rotation](docs/security/secrets); [Egress controls](docs/security/egress) | Implemented with explicit limits | `docs/security/SECRET_VAULT_GUIDE.md`; `docs/security/MTLS_WITH_NGINX_DOCKER.md`; `core/.../OAuthEgress.java`; `engine/.../GatewayEgressGuard.java` |
| Audit logs and incident response | [Audit and incident response](docs/security/audit-incident) | Implemented | `docs/operations/ANALYTICS_AND_OBSERVABILITY.md`; `studio-control/.../AuditLogController.java`; `engine/.../AuditLogService.java` |
| Analytics, traces, logs, alerts, usage | [Analytics](docs/operations/analytics); [traces](docs/operations/traces); [logs](docs/operations/logs-alerts) | Implemented; no SLA implied | `docs/operations/ANALYTICS_AND_OBSERVABILITY.md`; `docs/operations/TRACING_USER_GUIDE.md`; `analytics`; `studio-control/.../AnalyticsController.java` |
| Fleets, runtime registration, clustering, database | [Fleet operations](docs/operations/fleets); [Database and recovery](docs/operations/database); [Clustering](docs/operations/clustering) | Implemented | `docs/operations/FLEETS_GUIDE.md`; `docs/operations/CLUSTERING_HA_GUIDE.md`; `docs/operations/DATABASE_OPERATIONS_GUIDE.md`; `studio-control/.../RuntimeRegistrationController.java` |
| Kubernetes, upgrades, troubleshooting | [Deployment and upgrades](docs/operations/deployment-upgrades); [Troubleshooting index](docs/operations/troubleshooting) | Implemented as operational guidance | `docs/operations/KUBERNETES_DEPLOYMENT_GUIDE.md`; `docs/operations/RELEASE_DISTRIBUTION_GUIDE.md`; `docs/user-guides/troubleshooting/*` |
| Stable wire and environment reference | [Wire surfaces](docs/reference/wire-surfaces); [Environment variables](docs/reference/environment) | Implemented; unstable internals omitted | `AGENTS.md`; runtime entry points; `docs/architecture/AI_OPENAI_COMPAT_SURFACE.md`; `docs/architecture/MCP_COMPAT_MATRIX.md` |
| Hosted/local search, release license, roadmap | — | Deferred / owner decision | No maintained local-search dependency is currently shipped; `LICENSE` remains an owner-action placeholder; no roadmap promises are public. |

## Role journeys

- **Developer:** [HTTP API tutorial](docs/tutorials/http-api) → [Flow(JS)](docs/build/flow-js) → [Portal](docs/publish/portal) → [traces](docs/operations/traces).
- **Platform operator:** [fleets](docs/operations/fleets) → [deployments](docs/build/deployments) → [production safety](docs/operations/production) → [clustering](docs/operations/clustering).
- **Security reviewer:** [threat model](docs/security/threat-model) → [identity providers](docs/security/identity-providers) → [egress controls](docs/security/egress) → [audit response](docs/security/audit-incident).
- **AI governance reviewer:** [AI journey](docs/tutorials/ai-application) → [AI governance](docs/governance/ai-governance) → [AI policies](docs/policies/ai) → [analytics](docs/operations/analytics).
- **Plugin author:** [plugin architecture](docs/plugins/architecture) → [Adapter SDK/TCK](docs/plugins/adapter-sdk) → [marketplace](docs/plugins/marketplace) → [adapter maturity](docs/plugins/adapters).
- **API consumer:** [Portal](docs/publish/portal) → [entitlements](docs/publish/entitlements) → [gateway guide](docs/gateways) → [troubleshooting](docs/operations/troubleshooting).

## Review discipline

When a source behavior is uncertain, leave it out of the public guide and record the omission here.
Do not promote a Preview surface, connector maturity label, or production claim without updating
the source reference and running the full validation suite.
