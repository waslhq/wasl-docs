# Customer documentation implementation audit

This is maintainer evidence, excluded from the rendered site and its search index.

The October 2026 audit covers all 122 public navigation pages against the current Wasl working
checkout. The baseline records application HEAD and content fingerprints, including relevant
uncommitted documentation changes. It describes the development implementation, not an assertion
that every capability is in a released binary or qualified for every deployment topology.

## Section review

| Sections | Implementation evidence | Outcome |
|---|---|---|
| Introduction, getting started, Studio tour, quickstarts | App entry points, launchers, environment contract, router, tenant/fleet registration | Corrected self-hosted docs prerequisites; added Canvas journey; preserved separate control/data-plane startup. |
| Core concepts | Tenant/session/RBAC, fleet resolution, bundle revision and deployment services | Corrected Draft/Sealed terminology, developer permissions, and feature-specific fleet binding behavior. |
| Build and integrate | Flow bindings, module entry, Canvas compiler/validator/editor, mapping engine, targets, OpenAPI import | Replaced retired Mappings workspace instructions; added Canvas and module guides; retained resource mappings and ordinary scripts. |
| Policies | Current catalog, policy implementations, policy controllers | Snapshot matches the runtime catalog; corrected JWT provider-mode example and API-key legacy-field interpretation. Defaults are explicitly catalog/Studio defaults, not a universal runtime claim. |
| Publish and consume | Portal catalog, App/credential/subscription services, Studio publication UI | Reviewed Product/Plan selectors, exposure, subscription states, and frozen snapshots; public API entitlement is separate from a saved artifact. |
| Gateway guides and API reference | Runtime route registration and request handlers | Added Responses/background/feedback Preview references, corrected durable AI job state, Event long-poll/commit URLs, Worker cancellation, probe guidance, and API response conventions. |
| AI/MCP governance | Governance controllers, evaluation pipeline, MCP protocol/grant/approval gate | Documented per-call approval separately from subscription approval, curated prompts/resources, and protocol versus Helm replica support. |
| Plugins and adapters | SDK/TCK, plugin manager/configuration/signature contracts, AdapterService and integration guides | Preserved connection aliases and result envelopes; retained explicit backend verification and adapter-specific maturity boundaries. |
| Security and identity | Auth policies/providers, secret registry/profiles, egress guard, certificates, audit services | Corrected provider-backed JWT fields, host-only egress allowlists, configuration-load secret resolution, rotation, and actual Preview authorization limits. |
| Operations, analytics, observability | Fleet/deployment/health, analytics/tracing/log export, database scripts, Helm | Corrected Observability versus Analyze navigation, removed internal deployment-table instructions, distinguished process-local helpers from shared policy state, and documented MCP chart limits. |
| Reference | Accepted runtime types, capability contracts, configuration and ingress | Removed rejected `gateway` alias guidance and internal coverage-inventory prerequisites; aligned surface/environment/version notes. |

## Concrete Preview gaps found

Documentation must not imply that every `/v1/*` operation executes route authorization:

- AI async status retrieval is tenant-scoped but does not independently verify per-job principal ownership.
  Native job polling bypasses compatibility credential binding; Responses retrieval applies credential
  tenant binding but then uses the same ownership-unchecked status lookup.
- Feedback binds a recognized credential's tenant when possible, but its handler does not independently
  require a valid credential, apply route entitlement, or verify correlation ownership.
- Public Preview guides now require an additional authenticated ownership/access boundary. This audit
  did not implement those runtime authorization fixes.
- A2A's configured-tenant, caller-supplied identity and in-memory task limits remain explicit.
- Stateless MCP transport does not override the shipped chart's one-replica/no-HPA restriction.

## Maintenance checks

`meta/implementation-audit.json` maps every public page to 30 source profiles. File and directory
fingerprints detect watched code changes, additions, and removals; page digests require reviewed
content changes. `check:implementation` also compares the policy snapshot to the actual catalog.

Run the implementation check from a checkout with Wasl sources. It fails on drift and identifies
pages needing review. After correcting and reviewing them, record an explicit reason with
`--record-review --profile <profile>`. New pages need evidence assignments. See `CONTRIBUTING.md`
for commands. The application's `scripts/check-user-docs.sh` is the source-side entry point;
AGENTS.md and CLAUDE.md require affected public guides to accompany behavior changes.

Standalone docs CI checks review coverage, MDX/links/navigation, published examples, static rendering,
local assets/search, and root/prefixed hosting. It cannot validate an unavailable private source
checkout. This workflow is a drift detector and review obligation, not automatic prose generation
or a guarantee of live backend compatibility.

## Verification scope

The new Canvas example is accepted by the current Studio Canvas validator. Its actual mapping and
Result expressions, and the published module's normal/rejected fixtures, were exercised. Public-doc
unit checks and static-site integration checks verify the rendered artifact. Browser review covers
Canvas/mapping/module navigation, section anchors, and local search. Live database, Kafka, Redis,
external providers, MCP approvals, and every production topology were not requalified in this
writing-only audit; their guides preserve the required deployed checks.

## Task-navigation and reference enhancement

The published set now includes 167 pages: 26 focused policy references, eight Flow binding pages, six recovery playbooks, example downloads, and fleet/promotion/rotation/version guidance. Existing page URLs and the consolidated policy reference remain available. New example archives are canonical YAML bundle definitions; plugin templates/fixtures remain separate JSON data.

Verification includes archive integrity, current Wasl bundle-format/Flow-parser validation for all five bundles, script/Canvas fixture outcomes, root/prefixed hosting, and focused browser navigation/search. These checks do not qualify live adapter backends or create supported release archives.

## AE-3 credential-generation review (2026-10-07)

Five guides now describe generation-bound Studio password proofs and sessions, reset/disable
invalidation, the bounded in-flight guarantee and explicit migration 108 rollout/rollback. The
16 tenancy-profile pages and database guide were reviewed against the current implementation;
unchanged traffic-auth, secrets, certificate and audit scopes remain separate. Actual User,
AuthSessionService and 108 up/down source fingerprints were added. Four PostgreSQL races fail on
the previous source commit and pass with the change; migration-runner upgrade/rollback and fresh
bootstrap/reapply pass. Browser verification on 5137 covers reset denial and current-password
recovery. Human OIDC SSO and concurrent federated/group/grant/tenant qualification remain open.

The content-drift guard initially detected the five edited guides before acknowledgement. After
semantic review and actual digest recording, all 30 documentation tests and the built-site test
passed. Source commit provenance is recorded in the JSON manifest after the implementation commit.

## October 26 AI/MCP candidate review

Reviewed the uncommitted AI/MCP usability candidate against the current source checkout. Updated
AI/MCP gateway, native endpoint, provider setup, quickstart, testing, publication and governance
guides. Native Responses/Decisions are bounded Preview with deterministic fixture evidence, not
live-provider qualification. Source revisions, serving revisions, provider checks, consumer proof,
catalog approval, per-call approval and actual dispatch remain distinct. The touched tenancy/build
watch is dependency deduplication only; API/Event case queues retain their existing default flow.
Publication changes carry safe resource context without granting access. No authentication-policy,
permission, secret-storage, deployment-migration or supported runtime port changes are introduced.
The manifest now explicitly watches shared AI composers, gateway test controls, MCP result/catalog
controls and native core contracts so future edits trigger these customer-guide reviews.


### TypeSafe Jev Decisions Preview review (2026-10-26)

Reviewed AI, AI qualification and egress guide scope against the current source checkout. Updated
provider setup, Decisions/API behavior, quickstart, surface and release notes. Added watched source
coverage for provider administration, Studio provider adapters and route creation. The TypeSafe
adapter reuses approved-profile, model, question and result flows, with actual approval state,
explicit unsupported operations and deterministic-only qualification. Local save/reopen/provider
checks do not establish real-provider or authenticated deployed-consumer qualification.
