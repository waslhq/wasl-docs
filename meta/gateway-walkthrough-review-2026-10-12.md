# Gateway walkthrough review — 2026-10-12

User-requested scope: comprehensive, sequential customer documentation for direct-proxy APIs,
policy attachment, Flow JS integration, AI Gateway and Event Gateway. Gateway acceptance work is
paused; this change authors and verifies documentation, without changing runtime code or creating
new gateway fixtures.

## Review basis

Reviewed against Wasl `39b7634e9484cb7aa626ee3e41e492770cfea719` and the existing API/JDBC, AI and
Event local browser evidence. Those rehearsals establish bounded local behavior, not general
production readiness. The new generic tutorial names/data are not the private acceptance fixture.

- API editor and bundle target editor: exact Direct proxy/Run a flow choices, target resolution,
  literal path rewrite and base-path concatenation, credential propagation controls, buffered versus
  Preview streaming, Draft/release workflow and policy attachment. DirectProxyExecutor confirms
  runtime path/header semantics; policy catalog/reference supplies accepted fields/stages.
- Flow authoring and AdapterBinding: entry script save, API path parameters versus direct mode,
  named JDBC connection, bound parameters, query row lists and update `updated` result. New scripts
  have executable documentation fixtures for allow/deny/empty/dependency failure and no write retry.
- AI profile/route/release and App workflow: kept provider discovery, provider test, release review
  and deployed consumer evidence distinct. Corrected short-guide bearer ambiguity, public alias
  versus provider model, direct route deployment, and 404/403 distinctions from OpenAiCompatHandler
  and AiPlanEnforcer. Existing comprehensive governance/evaluation references remain linked.
- Event UI, handlers, policy engine and current browser evidence: corrected whole-body produce,
  500-element batch cap and 400 validation status; documented supported schema subset and ignored
  keywords, optional static authentication versus managed Portal gating, source discovery/activation,
  named-Portal approval and Event subscription ID handoff, default latest position, response value
  encoding, commit next-offset semantics, reconnect limitation, unknown-write timeouts and retirement.
- SafeBaseUrlResolver: registered fleet URL trust, exact-host Studio setting and local resolver
  precedence. Runtime audit attribution is explicitly limited. No green integrated Studio round-trip
  is claimed where the existing fleet URL blocked it.
- FlowListenerManager and source-admission design: async admission fails closed; removed false inline
  fallback guidance. Worker listener execution was not newly qualified in this docs change.

## Public-content and qualification boundaries

Only synthetic names, example.com/placeholder endpoints and placeholder credentials appear in
published content. No personal account screenshots, acceptance resource IDs, private infrastructure,
key values or internal test-report links are published. Existing approved public screenshots remain
unchanged. Current-development status remains visible; no release/GA claim is added.

The seven new documentation fixtures execute the published JavaScript with controlled adapter
results and check the Event example/schema configuration. They do not connect a real database or
provider. Existing live rehearsal evidence informed behavior corrections; readers must run the
documented checks against their own plugin/runtime/backend and permissions.

## Validation record

- `npm test`: 56 tests passed, including seven new executable documentation fixtures.
- `npm run test:site`: all 193 public pages, internal anchors and local assets passed; maintainer
  files remain excluded. Initial duplicate navigation icons were corrected before the passing run.
- `DOCS_BASE_PATH=/wasl-docs npm run test:site`: passed the same route/asset checks under a hosting
  prefix. Restored the normal root preview with a final successful `npm run build`.
- Wasl `scripts/check-user-docs.sh`: source fingerprints match all 193 reviewed pages.
- Browser review: tutorial navigation, direct-proxy policy anchor/table, Flow JS sections, Event
  schema warning and steps, AI streaming code, search result and Escape dismissal. Search for
  `direct proxy` ranked the new tutorial first. At 390px, mobile Menu opened, the Event tutorial
  link navigated and closed the menu, and document width remained 390px with no horizontal overflow.
  The temporary viewport was reset. The browser preview uses the final root build.
- `git diff --check`: clean. No private fixture names, local account paths or credential values
  were introduced into the four main walkthroughs.

The dedicated `gateway-walkthroughs` profile records the reviewed files; unrelated historical
review profiles are preserved. No site publication or runtime fix is implied by these checks.
