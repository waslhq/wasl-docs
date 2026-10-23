# Implementation backlog review — 2026-10-23

Reviewed application commit `3517d9d45a23f0d70f50b93ce1154d0b15bc9453` against each profile's previously recorded commit. The 97 findings are source/profile pairs across 31 profiles, not 97 independent defects. Full diffs, including new and removed files, were inspected; overlapping source hunks were reviewed once and applied to each affected profile. Style-only changes were distinguished from behavior and navigation changes.

Only these 31 reviewed profiles are advanced. Other profile provenance and screenshot capture records are retained. This is a documentation alignment review, not a fresh runtime qualification.

## Review decisions

| Profile | Entries | Prior source commit | Review and guide decision |
|---|---:|---|---|
| studio | 4 | `3fb2da321c877408230600453d53a83ba7133389` | Reviewed navigation, shell/theme, compact inventory and bundle workspace changes. Updated Design → Bundles paths, Explorer overlay/resizing, Actions and Readiness instructions. Assistant footer placement is already documented. No runtime or permission change is inferred from presentation. |
| tenancy | 4 | `250e6c786b9426bb4d49f0265eb25384f5e51f76` | Reviewed auth/sidebar/welcome diffs: branding, semantic colors and welcome-name fallback only. Tenant selection, roles, session and isolation instructions remain valid; no authentication behavior changed in these hunks. |
| fleets | 4 | `4b9113429aa6b0254cc2c325e80be7bf30ba05df` | Reviewed all fleet source drift: semantic color/token substitutions and UI styling. Placement, heartbeat, ingress, configuration and runtime registration behavior remain unchanged; existing fleet guides remain accurate. |
| revisions | 3 | `3fb2da321c877408230600453d53a83ba7133389` | Reviewed bundle header, revision/actions and deployment UI changes. Documented Actions → Compare revisions / Save as new revision, status strip and Explorer behavior. Draft/seal, copy, rollback and placement contracts remain unchanged. |
| bundles | 2 | `3fb2da321c877408230600453d53a83ba7133389` | Reviewed bundle detail/explorer and API editor changes. Corrected narrow-screen overlay behavior, Add API guidance and mock publication/authentication boundary; existing revision and resource support remains intact. |
| canvas | 4 | `db1aab8a750261e39425840d544583c874e7348f` | Reviewed Canvas, diagnostics and workspace diff including collapsed supporting-script rail and styling. Existing managed Canvas, mappings and compilation boundaries remain valid. Updated Flow workspace instructions without claiming a new runtime. |
| flows | 8 | `07195e5cba8104fcd4ac6a5da7f7b2d8d415575e` | Reviewed Flow test controls and F-17 transport marker/error classification against handler/tests. Updated Settings, Assertions, Requests/HTTP simulation and narrow Request/Result instructions. Existing caught-failure, uncertain-write and public versus authenticated Studio diagnostics descriptions remain valid. |
| targets | 6 | `42ef99c8ba037926e7cf034b95f9917e66f4fcad` | Reviewed target selector, direct-proxy path expansion and inspection changes. Documented declared parameter substitution, encoded segments/catch-all, forbidden dot/NUL values, save/preflight validation and typed errors. Existing catalog versus fleet binding and TLS boundaries are preserved. |
| policies | 4 | `db1aab8a750261e39425840d544583c874e7348f` | Reviewed policy editor, lifecycle/attachment and gateway failure diffs. Added collapsed JSON configuration preview instructions; reviewed guided values, stage choice, custom error bodies and standard rejection envelope. Runtime policy catalog matches snapshot; no regeneration or new policy type is needed. |
| publication | 2 | `250e6c786b9426bb4d49f0265eb25384f5e51f76` | Reviewed Product/App/Portal Event-context routing and partial-save handling. Updated Event tutorial to shared Product/Plan/App workflow and distinguished admin subscription from Portal approval. No claim that publication itself adds API authentication or that failed Plan lookup permits saving. |
| api | 2 | `996ba8bcb360deb98c9d02704ab12d2744520436` | Reviewed GatewayRequestHandler, direct-proxy expansion/egress classification and canonical error envelopes. Updated direct-proxy tutorial and deployment advisories; previously qualified 401/502/504 contracts remain accurate. Normal script/configuration errors and custom policy responses retain their limits. |
| ai | 5 | `b2ecc50225f7ea5ef51ce7227e25e05b5f035e57` | Reviewed AI route workspace tabs, provider/routing controls, policy editing, access popover and readiness. Updated gateway guide, tutorial and quickstart to Models & routing, explicit Save routing and Policies; unchanged provider qualification, admission, quota and streaming boundaries retained. |
| event | 3 | `8eff65f4b186a45bd232ae7e68a779b4f10bb702` | Reviewed endpoint inventory/detail, Topics & sources, App access and shared consumer journey changes. Updated Activate source, Publish endpoint, Deploy to fleet, Use endpoint and Product/App steps. Corrected stale tutorial claim that consume quotas only count usage; existing consume reference describes enforcement and partial-delivery boundaries. |
| worker | 2 | `b2ecc50225f7ea5ef51ce7227e25e05b5f035e57` | Reviewed schedule detail/edit/viewer behavior, payload/overlap, automatic runs, last-job fetch failure and DLQ action. Updated Worker schedule guide. Manual run, deployment, durable job, retry and reconciliation semantics remain unchanged. |
| mcp | 4 | `c46b9dd23a80d70b0e0704d06e3d570c826b0c6f` | Reviewed registry tabs, connection inspection, catalog schema provenance, governance consumers/approvals and inspection service. Corrected configuration/test/catalog workflow, instance inspection versus serving-fleet readiness, output-schema/timestamp evidence, normal App-derived grants and Studio API-only exposure. Served stateless and egress dual-era protocols are unchanged. |
| a2a | 1 | `aab5a4a5fb3871370eb33244ee41228f1ae525dc` | Reviewed A2A Overview/Skills/Connect, refresh errors, preview identity and governance navigation. Updated selected-tenant versus runtime tenant/slug and empty-card interpretation. Existing Preview authentication, execution and storage limitations remain explicit. |
| certificates | 1 | `b7616ee5f3163e035b14bc287909e58a885cb486` | Reviewed certificate UI drift: semantic colors only. Key non-export, permissions, HTTPS material, rotation and mirror reconciliation documentation remains valid. |
| secrets | 1 | `f2214a136d509aa985169e56bb42aa12b692a84f` | Reviewed secret editor/vault UI drift: layout and semantic color updates only. Secret-reference, encryption/provider and non-disclosure instructions remain valid. |
| egress | 2 | `f24ff79779de51ca8e0a70e9b1cead8f06dafa4d` | Reviewed EgressGuard malformed URL classification/literal-address advisory and GatewayEgressGuard hints. Updated security guide and direct-proxy/preflight instructions; neutral OAuth aliases do not configure target egress. DNS-to-connect pinning remains unresolved. |
| analytics | 5 | `71b1d4711d0b397148fb05e8a79d31df74ed88fc` | Reviewed metrics, reports, traces and alert UI diffs; color/token changes do not alter queries, payload privacy or trace contracts. Existing observability guides remain accurate; retained error-envelope explanation from prior qualified fix. |
| audit | 1 | `250e6c786b9426bb4d49f0265eb25384f5e51f76` | Reviewed audit UI diff: semantic color substitutions only. Existing access, tenant scope, durability and best-effort action boundaries remain accurate. |
| consumer-subscription-save | 3 | `9e5f79db06bd9e1cedd4890030998433727f0951` | Reviewed SharedPortalRequests and Portal Event context/filtered request routing. Event tutorial now follows Product/App access and named/shared Portal review paths. Subscription semantics and failed-read save guards remain intact. |
| portal-ui | 3 | `9e5f79db06bd9e1cedd4890030998433727f0951` | Reviewed shared App/Product forms and Event continuation context. Existing Portal account/key/subscription boundaries remain valid; corrected Event guide to current shared workflow rather than retired provisioning modal. |
| consumer-usage-attribution | 1 | `9e5f79db06bd9e1cedd4890030998433727f0951` | Reviewed remaining handler drift and already reviewed error-envelope changes. No change to usage identity attribution; canonical public failures preserve correlation without exposing credentials. |
| portal-request-diagnostics | 1 | `0d8980ff29fb8a26af017c52098189e69bfb5f69` | Reviewed remaining response-writer drift. Existing diagnostic guide correctly distinguishes canonical public error/status/correlation and optional legacy policy fields from custom responses; no new request payload disclosure. |
| api-lifecycle | 2 | `3fb2da321c877408230600453d53a83ba7133389` | Reviewed configured API lifecycle surface and bundle/API mode integration. The diagram is configuration, not execution evidence. Current execution modes and saved-source/deployed testing distinctions remain accurate. |
| deployment-client | 1 | `74cddc938c62072e7157739f41e794f05ea12095` | Reviewed deployment preflight rewrite validation and conservative egress findings. Added invalid rewrite blockers versus non-authoritative egress advisories; actual runtime environment, DNS and invocation still require verification. |
| operator-ui | 4 | `8c5102906d36ea5c91a7ec3c18c0b872f040fb8d` | Reviewed fleet/secret/certificate/audit operator UI changes; semantic colors and layout do not alter backend permissions or operations. Existing operator guides remain valid. |
| lifecycle-ui | 3 | `db1aab8a750261e39425840d544583c874e7348f` | Reviewed API/AI/Event/MCP lifecycle components and navigation callbacks. Updated readiness and configuration-tab instructions, preserving that diagrams describe saved configuration and do not establish authorization or successful execution. |
| worker-authoring | 2 | `07195e5cba8104fcd4ac6a5da7f7b2d8d415575e` | Reviewed Worker authoring changes shared with schedule profile: name opens details, viewer inspection, Payload and overlap, Automatic runs, Last run Unavailable and Inspect error. Updated schedule guide without changing public job semantics. |
| gateway-walkthroughs | 9 | `07195e5cba8104fcd4ac6a5da7f7b2d8d415575e` | Reviewed all changed walkthrough UI sources, including removed Event provisioning modal, MCP exposure/testing/catalog controls, AI routing tabs, A2A preview and bundle navigation. Updated corresponding quickstarts/tutorials; preserved retained runtime bindings and Preview boundaries instead of inventing authoring controls. |

## Source entries reviewed

### studio

- `studio-control/src/main/resources/webapp/src/components/BundleDetails.vue`
- `studio-control/src/main/resources/webapp/src/views/Home.vue`
- `studio-control/src/main/resources/webapp/src/views/WelcomeStudioView.vue`
- `studio-control/src/main/resources/webapp/src/components/ProductPickerModal.vue`
### tenancy

- `studio-control/src/main/resources/webapp/src/views/LoginView.vue`
- `studio-control/src/main/resources/webapp/src/views/UserManagement.vue`
- `studio-control/src/main/resources/webapp/src/composables/useAuth.js`
- `studio-control/src/main/resources/webapp/src/views/TenantSelectionView.vue`
### fleets

- `studio-control/src/main/resources/webapp/src/views/fleets/tabs/FleetOverviewTab.vue`
- `studio-control/src/main/resources/webapp/src/views/fleets/FleetDetail.vue`
- `studio-control/src/main/resources/webapp/src/components/fleets/FleetCard.vue`
- `studio-control/src/main/resources/webapp/src/views/fleets/FleetsIndex.vue`
### revisions

- `studio-control/src/main/java/com/wasl/integration/studio/control/services/RevisionManagementService.java`
- `studio-control/src/main/resources/webapp/src/components/BundleDetails.vue`
- `studio-control/src/main/resources/webapp/src/components/ApigeeStyleHeader.vue`
### bundles

- `studio-control/src/main/resources/webapp/src/components/BundleDetails.vue`
- `studio-control/src/main/java/com/wasl/integration/studio/control/services/InterfaceManagementService.java`
### canvas

- `studio-control/src/main/resources/webapp/src/views/FlowCanvasLab.vue`
- `studio-control/src/main/resources/webapp/src/components/CanvasTaskEditor.vue`
- `studio-control/src/main/resources/webapp/src/components/CanvasExecutionInspector.vue`
- `studio-control/src/main/resources/webapp/src/components/CanvasVariablesPanel.vue`
### flows

- `engine/src/main/java/com/wasl/integration/engine/gateway/flow`
- `studio-control/src/main/resources/webapp/src/components/FlowDetailView.vue`
- `studio-control/src/main/resources/webapp/src/components/FlowModulesTab.vue`
- `studio-control/src/main/resources/webapp/src/components/worker/WorkerFlowTestPanel.vue`
- `studio-control/src/main/resources/webapp/src/components/FlowContractTab.vue`
- `studio-control/src/main/resources/webapp/src/components/FlowSampleInputs.vue`
- `studio-control/src/main/resources/webapp/src/components/FlowSchemaEditor.vue`
- `studio-control/src/main/resources/webapp/src/components/FlowVariableFields.vue`
### targets

- `engine/src/main/java/com/wasl/integration/engine/gateway/flow/http`
- `studio-control/src/main/resources/webapp/src/views/TargetServersView.vue`
- `engine/src/main/java/com/wasl/integration/engine/gateway/proxy`
- `studio-control/src/main/resources/webapp/src/components/targets/TargetPoolEditor.vue`
- `studio-control/src/main/resources/webapp/src/components/targets/TargetBindingDrawer.vue`
- `studio-control/src/main/resources/webapp/src/components/BundleTargetEditModal.vue`
### policies

- `studio-control/src/main/resources/webapp/src/components/api-gateway`
- `studio-control/src/main/resources/webapp/src/components/PolicySetEditorModal.vue`
- `studio-control/src/main/resources/webapp/src/components/PolicyEditorModal.vue`
- `studio-control/src/main/resources/webapp/src/components/PolicyStructuredField.vue`
### publication

- `studio-control/src/main/resources/webapp/src/views/ConsumerProductDetailView.vue`
- `studio-control/src/main/resources/webapp/src/views/ConsumerAppDetailView.vue`
### api

- `studio-control/src/main/java/com/wasl/integration/studio/control/services/InterfaceManagementService.java`
- `studio-control/src/main/resources/webapp/src/components/APIEditModal.vue`
### ai

- `studio-control/src/main/resources/webapp/src/views/AiGatewayDetailView.vue`
- `studio-control/src/main/resources/webapp/src/views/ApprovedAiProvidersView.vue`
- `studio-control/src/main/resources/webapp/src/views/AiGatewayListView.vue`
- `studio-control/src/main/resources/webapp/src/components/ai-gateway/modals/AiRouteDeployModal.vue`
- `studio-control/src/main/resources/webapp/src/views/ConsumerProductDetailView.vue`
### event

- `studio-control/src/main/resources/webapp/src/views/events`
- `studio-control/src/main/resources/webapp/src/components/event-gateway/EventContractModal.vue`
- `studio-control/src/main/resources/webapp/src/components/event-gateway/EventValidationModal.vue`
### worker

- `studio-control/src/main/resources/webapp/src/views/worker`
- `studio-control/src/main/resources/webapp/src/components/worker/WorkerReplayReview.vue`
### mcp

- `engine/src/main/java/com/wasl/integration/engine/mcp`
- `engine/src/main/java/com/wasl/integration/engine/McpGatewayApp.java`
- `studio-control/src/main/resources/webapp/src/views/mcp`
- `studio-control/src/main/java/com/wasl/integration/studio/control/services/mcp/McpManagementService.java`
### a2a

- `studio-control/src/main/resources/webapp/src/views/a2a`
### certificates

- `studio-control/src/main/resources/webapp/src/views/CertificatesView.vue`
### secrets

- `studio-control/src/main/resources/webapp/src/views/SecretProvidersView.vue`
### egress

- `core/src/main/java/com/wasl/integration/core/net/EgressGuard.java`
- `engine/src/main/java/com/wasl/integration/engine/gateway/flow/http/GatewayEgressGuard.java`
### analytics

- `studio-control/src/main/resources/webapp/src/views/ApiMetricsView.vue`
- `studio-control/src/main/resources/webapp/src/views/TraceViewer.vue`
- `studio-control/src/main/resources/webapp/src/views/CustomReportsView.vue`
- `studio-control/src/main/resources/webapp/src/views/DeveloperAnalysisView.vue`
- `studio-control/src/main/resources/webapp/src/components/trace`
### audit

- `studio-control/src/main/resources/webapp/src/views/AuditLogView.vue`
### consumer-subscription-save

- `portal/src/main/resources/webapp/src/next/views/NextAppsView.vue`
- `studio-control/src/main/resources/webapp/src/components/SharedPortalRequests.vue`
- `studio-control/src/main/resources/webapp/src/views/PortalsView.vue`
### portal-ui

- `portal/src/main/resources/webapp/src/next/views/NextApiDetailsView.vue`
- `portal/src/main/resources/webapp/src/next/views/NextAppsView.vue`
- `portal/src/main/resources/webapp/src/next/lib/plan-presentation.js`
### consumer-usage-attribution

- `portal/src/main/resources/webapp/src/next/views/NextAppsView.vue`
### portal-request-diagnostics

- `portal/src/main/resources/webapp/src/next/views/NextAppsView.vue`
### api-lifecycle

- `studio-control/src/main/resources/webapp/src/components/api-gateway/BundleLifecyclePanel.vue`
- `studio-control/src/main/resources/webapp/src/components/BundleDetails.vue`
### deployment-client

- `studio-control/src/main/java/com/wasl/integration/studio/control/services/RevisionManagementService.java`
### operator-ui

- `studio-control/src/main/resources/webapp/src/views/AlertRulesView.vue`
- `studio-control/src/main/resources/webapp/src/views/SlaConfigView.vue`
- `studio-control/src/main/resources/webapp/src/views/AlertsView.vue`
- `studio-control/src/main/resources/webapp/src/views/fleets/wizards/RegisterRuntimeWizard.vue`
### lifecycle-ui

- `studio-control/src/main/resources/webapp/src/components/api-gateway/FlowTestPanel.vue`
- `studio-control/src/main/resources/webapp/src/components/ApigeeStyleHeader.vue`
- `studio-control/src/main/resources/webapp/src/views/DeploymentsView.vue`
### worker-authoring

- `studio-control/src/main/resources/webapp/src/components/FlowDetailView.vue`
- `studio-control/src/main/resources/webapp/src/components/worker/WorkerFlowTestPanel.vue`
### gateway-walkthroughs

- `studio-control/src/main/resources/webapp/src/components/APIEditModal.vue`
- `studio-control/src/main/resources/webapp/src/components/BundleTargetEditModal.vue`
- `studio-control/src/main/resources/webapp/src/components/BundleDetails.vue`
- `studio-control/src/main/resources/webapp/src/components/FlowDetailView.vue`
- `studio-control/src/main/resources/webapp/src/components/api-gateway/FlowTestPanel.vue`
- `studio-control/src/main/resources/webapp/src/components/event-gateway`
- `studio-control/src/main/resources/webapp/src/views/events/EventsWorkbench.vue`
- `studio-control/src/main/resources/webapp/src/components/ai-gateway/modals/AiPluginConfigModal.vue`
- `engine/src/main/java/com/wasl/integration/engine/gateway/proxy/DirectProxyExecutor.java`

## Changed customer pages

- `api-reference/event/consume`
- `build/bundles-apis`
- `build/deployments`
- `build/flow-js`
- `build/testing-debugging`
- `gateways/a2a`
- `gateways/ai`
- `gateways/event`
- `gateways/mcp`
- `getting-started/gateway-quickstarts/ai`
- `getting-started/gateway-quickstarts/api`
- `getting-started/gateway-quickstarts/event`
- `getting-started/gateway-quickstarts/mcp`
- `governance/mcp-governance`
- `policies/configuration`
- `security/egress`
- `tutorials/ai-application`
- `tutorials/mcp-external`
- `tutorials/mcp-served`
- `getting-started/studio-workflows`
- `operations/worker-schedules`
- `tutorials/direct-proxy`
- `tutorials/event-endpoint`
- `tutorials/flow-js-integration`

## Screenshot follow-up

The subsequent source-aware audit identified 25 stale captures, correcting the initial count of 23. All 25 were recaptured and visually reviewed on 2026-10-23. See [screenshot recapture record](screenshot-recapture-2026-10-23.md) for provenance and scope.

## Verification

- `scripts/check-user-docs.sh` from the application checkout: passed; fingerprints match all 193 reviewed pages, with zero implementation drift entries.
- `npm test`: 56 passed, zero failed.
- `npm run test:site`: 193 pages validated, MDX compiled, assets/links checked, static site built; generated-site integration test passed.
- Policy snapshot comparison: unchanged and matches the source catalog.
- `git diff --check`: passed.
- Browser spot checks: current Studio bundle status/Flow Settings, MCP internal tabs and Test tools, Event inventory and endpoint workspace match revised instructions. No credential, deployment, grant, consumer invocation or provider call was changed for this review. Rendered direct-proxy and external-MCP guides were inspected, including navigation, updated text and layout. This is bounded UI/documentation review, not a replay of all end-to-end tutorials.
- Screenshot freshness was subsequently resolved by the 25-image current-build recapture; source-aware checks are included in the follow-up verification.

Application source remains unchanged. The owner requested committing and pushing the completed documentation review and screenshot refresh together.
