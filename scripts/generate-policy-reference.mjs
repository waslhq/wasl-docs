import {readFile, writeFile, mkdir, realpath} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

// The snapshot is intentionally kept under meta/, outside the published navigation.
export function generatePolicyReference(catalog) {
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('{', '&#123;').replaceAll('}', '&#125;')
    .replaceAll('|', '&#124;').replaceAll('\n', ' ');
  const code = value => '`' + escape(typeof value === 'string' ? value : JSON.stringify(value)) + '`';
  const list = values => values?.length ? values.map(code).join(', ') : 'None';
  const sections = [
    '---', 'title: "Policy configuration reference"',
    `description: "Fields, Studio defaults, stages, dependencies, and JSON templates for all ${Object.keys(catalog.policyTypes).length} built-in policy types."`,
    'icon: "book-open"', '---', '',
    'Use this reference while creating a policy definition. Start with the [configuration walkthrough](/policies/configuration) for a complete protected API, and the [catalog](/policies/catalog) for failure codes and operational guidance.', '',
    'Fields belong at the root of the definition beside `type`. Shared metadata fields are `name`, `description`, `version`, and `enabled`. The field tables show the installed catalog\'s **Studio/template defaults**; runtime validation and dependency readiness still apply. A form-required field can have a default, and conditional requirements may depend on another field. Replace template placeholders with tenant-owned references before deployment.', '',
    'Each example is a starting configuration, not proof of connectivity or a complete authorization setup. Test accepted and rejected requests through the deployed runtime. Direct Flow tests do not execute the API policy chain.', '',
    '## Choose a policy', '', '| Type | Purpose |', '|---|---|',
    ...Object.entries(catalog.policyTypes).map(([type, policy]) => `| [${code(type)}](#${type.replaceAll('.', '')}) | ${escape(policy.description)} |`), '',
    '## Compatibility aliases', '', '| Older type key | Canonical type key |', '|---|---|',
    ...Object.entries(catalog.aliases).map(([alias, canonical]) => `| ${code(alias)} | ${code(canonical)} |`), '',
    'Use canonical keys for new definitions. Compatibility wrappers and stages are documented per type below; they do not create additional execution hooks.', '',
    '## Important configuration boundaries', '',
    '- IP filtering/reputation, IP rate/quota keys and telemetry use the runtime-verified client address. `GATEWAY_TRUSTED_PROXY_CIDRS` is empty by default; raw forwarding headers cannot establish identity. The IP policy `trustProxyHeaders` flag selects verified client versus socket peer and never expands proxy trust. Read [API Gateway](/gateways/api/proxy#client-address-trust).',
    '- `auth.apikey` uses Portal App keys. Its legacy `enforceProductPlan` value is accepted in existing documents but does not control authorization; App subscription checks belong to the gateway.',
    '- `security.jsonschema` supports a structural subset: types, required properties, enum, item schemas/counts, string lengths, and numeric bounds. Do not assume `additionalProperties`, formats, or every JSON Schema keyword is enforced.',
    '- `security.data-masking` changes data only where its hook executes. It cannot retract earlier trace events or logs.',
    '- `auth.mtls.enableRevocationCheck: true` is rejected; CRL/OCSP must be separately configured and tested at the TLS terminator.',
    '- `ai.guardrail` response behavior requires the AI response pipeline. A request-only hook does not provide post-response inspection.',
    '- Only `message.log` is offered at `post.client`; it logs a static event after the response is committed. Other policies cannot execute there.', ''
  ];
  for (const [type, policy] of Object.entries(catalog.policyTypes)) {
    sections.push(`## ${code(type)}`, '', escape(policy.description), '',
      `**Category:** ${escape(policy.category)}. **Stages:** ${list(policy.allowedStages)}.`, '',
      `**Dependencies:** ${list(policy.dependencies)}. **Counter/state scope:** ${escape(policy.counterScope)}.`, '',
      `**Failure/lifecycle behavior:** ${escape(policy.faultSemantics)}`, '',
      `**Template inputs to supply:** ${list(policy.templateRequires)}.`, '');
    if (policy.stageRules) {
      sections.push('Additional stage restrictions:', '', '```json', JSON.stringify(policy.stageRules, null, 2), '```', '');
    }
    if (policy.compatibilityStages) {
      sections.push(`**Compatibility stages:** ${list(policy.compatibilityStages)}. For circuit breaking, legacy \`target.response\` attachments are accepted for compatibility but do not govern admission. Attach at \`target.request\` for new configurations.`, '');
    }
    if (policy.compatibilityConfig || policy.compatibilityFields) {
      sections.push(`**Compatibility configuration:** ${escape(policy.compatibilityConfig ? `${policy.compatibilityConfig.wrapper}: ${policy.compatibilityConfig.precedence}.` : 'See field mappings below.')}`, '');
      if (policy.compatibilityFields) sections.push('```json', JSON.stringify(policy.compatibilityFields, null, 2), '```', '');
    }
    sections.push('| Field | Value type | Studio default | Requirement and use |', '|---|---|---|---|');
    for (const field of policy.fields) {
      const details = [field.required ? 'Form required.' : 'Optional or defaulted.', field.readonly ? 'Read-only in Studio.' : '', field.help ?? '',
        field.options?.length ? 'Choices: ' + field.options.map(option => typeof option === 'object' ? option.value : option).join(', ') + '.' : ''].filter(Boolean).join(' ');
      sections.push(`| ${code(field.name)} | ${code(field.configType ?? field.type)} | ${Object.hasOwn(field, 'default') ? code(field.default) : 'Not set'} | ${escape(details)} |`);
    }
    sections.push('', '**Starting definition**', '', '```json', JSON.stringify(policy.example, null, 2), '```', '');
  }
  sections.push('## Verify your definition', '',
    'Save in a Draft revision, inspect the effective attachment chain, preflight dependencies, and test the deployed API. Include missing identity, malformed body, limit exhaustion, scope mismatch, and unavailable dependency cases as appropriate. Read [policy lifecycle](/policies/lifecycle), [testing and debugging](/build/testing-debugging), and [traces](/operations/traces) for verification.', '');
  return sections.join('\n');
}


export const policyRoute = type => `policies/reference/${type.replaceAll('.', '-')}`;

const verificationCases = {
  "message.extract": ["Extract a literal body key or query value.", "Exercise missing/null, duplicates and malformed input.", "Confirm bounded variables and no target call after failure."],
  "message.assign": ["Replace/merge/set/remove buffered JSON.", "Try missing variables, invalid indexes and error-status remapping.", "Verify atomic mutation and HEAD/204/304 transport behavior."],
  "message.check": ["Supply variables that satisfy the configured checks.", "Fail a check and inspect the BUSINESS_ code and configured status.", "Verify the API Errors envelope and no security-success conversion."],
  "message.transform": ["Apply a named mapping or XML element-tree codec.", "Try missing assets, malformed JSON/XML and a DTD.", "Compare output with the same Flow/Canvas utility and its bounds."],
  "auth.apikey": [
    "An active App key with the required subscription.",
    "Omit the key, use a revoked test key, and isolate a validation-store outage.",
    "Compare 401, gateway entitlement denial, and provider-unavailable 503 separately."
  ],
  "auth.basic": [
    "Active App Basic credentials.",
    "Omit/malformed Basic credentials; isolate credential-store unavailability.",
    "Verify the policy auth decision separately from the downstream subscription check."
  ],
  "auth.jwt": [
    "A current signed token from the referenced provider.",
    "Use expired tokens and a token missing required App binding.",
    "Inspect token rejection versus jwt.app_binding_required; never alter signature verification to make the sample pass."
  ],
  "auth.oauth2": [
    "A valid provider token with the configured scopes/audience.",
    "Remove a required scope; use an expired/inactive token; isolate provider unavailability.",
    "Distinguish 401 identity failures, 403 scope/audience failures, and provider failures."
  ],
  "auth.mtls": [
    "A trusted, unexpired client certificate with the intended binding.",
    "Omit the certificate and test an untrusted disposable certificate.",
    "Verify native peer TLS or an explicitly trusted certificate-proxy peer, 400/401/403 rejection and zero denied business work; true on the reserved revocation setting is rejected."
  ],
  "security.jsonschema": [
    "A body that matches the schema.",
    "Send an undeclared property with additionalProperties false, remove a required field, and send a value that breaks a pattern or format.",
    "Verify 400 JSON_SCHEMA_INVALID; the error names the JSON Pointer of each failing value (at most 10)."
  ],
  "config.kvm": [
    "A configured fleet secret alias required by the Flow.",
    "Use a missing alias/reference in an isolated configuration.",
    "Inspect resolution failure without displaying the resolved secret."
  ],
  "rate.limit": [
    "Requests below the token-bucket budget.",
    "Exceed the configured rate and isolate Redis failure.",
    "Inspect 429 and the configured fail-closed/degradation behavior."
  ],
  "rate.limit.fixed": [
    "Requests below the fixed-window budget.",
    "Exceed the window count, then repeat across a window boundary.",
    "Inspect counter key and 429; boundary bursts differ from sliding-window behavior."
  ],
  "rate.limit.sliding": [
    "Requests below the rolling-window budget.",
    "Exceed it while keeping prior request timestamps inside the window.",
    "Confirm 429 until timestamps age out, and isolated Redis outage behavior."
  ],
  "quota": [
    "Usage below the configured period quota.",
    "Exceed quota using an isolated identity and compare overage settings.",
    "Inspect quota exhaustion; do not consume a real customer allocation for a demo."
  ],
  "cors": [
    "A request/preflight from an allowed browser origin.",
    "Use an unlisted origin and unsupported method/header combination.",
    "Inspect returned CORS headers with a browser; CORS is not server-side consumer authentication."
  ],
  "ip.filter": [
    "A request from an allowed test source address.",
    "Use a denied test source address.",
    "Check the trusted proxy/source-IP boundary before interpreting the denial."
  ],
  "security.request-validation": [
    "Use declared request path/verb/body and response status/header/body schemas.",
    "Reject an unknown operation explicitly; return an invalid buffered response.",
    "Inspect request 422 or sanitized response 502; omitted new options retain legacy request behavior."
  ],
  "security.sizelimit": [
    "A body and headers below their configured limits.",
    "Exceed each limit independently using synthetic content.",
    "Separate policy rejection from the runtime/edge maximum body-size gate."
  ],
  "security.threat-protection": [
    "A bounded normal JSON/XML payload.",
    "Use controlled synthetic depth/size or signature violations.",
    "Verify configured inspection boundaries; do not run unbounded payload generation against shared services."
  ],
  "security.data-masking": [
    "A synthetic sensitive field matching the selected path/pattern.",
    "Change the selector/path and inspect both matching and nonmatching fields.",
    "Verify the specific hook and later trace/log evidence; earlier exported events are not retracted."
  ],
  "security.waf": [
    "A normal request that does not match the configured rules.",
    "Use a documented synthetic match in block, log, and tag modes.",
    "Compare WAF_RULE_MATCHED denial with modes that allow traffic."
  ],
  "security.bot-detection": [
    "A normal client pattern under the configured score.",
    "Exercise a bounded suspicious pattern and compare log versus block mode.",
    "Only block mode denies; behavior counters can be node-local."
  ],
  "security.ip-reputation": [
    "A test IP absent from a reachable operator-owned feed.",
    "Include a test IP; isolate an empty/unavailable feed with the selected fallback.",
    "Compare IPREP_BLOCKED with IPREP_FEED_UNAVAILABLE and intentional allow fallback."
  ],
  "traffic.concurrency-limit": [
    "Work below the configured in-flight cap.",
    "Hold safe requests open and exceed the cap on one replica.",
    "Inspect 429 and permit release; adding replicas changes aggregate capacity."
  ],
  "traffic.header-transform": [
    "A response/request with headers chosen for remove, rename, and set.",
    "Attempt an invalid/transport header in an isolated Draft.",
    "Verify operation order and the specific stage; unsafe configuration should fail validation."
  ],
  "traffic.circuitbreaker": [
    "A healthy target call.",
    "Trigger controlled target failures to the threshold, then restore the target after cool-down.",
    "Inspect CIRCUIT_BREAKER_OPEN and recovery with the target.request attachment."
  ],
  "traffic.spike-arrest": [
    "Requests spaced below the configured rate.",
    "Send a bounded burst exceeding the configured buffer.",
    "Inspect 429 and Retry-After without treating the policy as a fixed-window quota."
  ],
  "traffic.response-cache": [
    "Repeated eligible successful GETs against a deterministic safe response.",
    "Compare authenticated/oversized/ineligible requests and configured varyBy values.",
    "Verify skip and key variation; do not cache personalized data without a reviewed isolation strategy."
  ],
  "ai.guardrail": [
    "An ordinary synthetic prompt within configured checks.",
    "Send a controlled configured match in report and enforce modes.",
    "Compare findings with AI_GUARDRAIL_BLOCKED; use the actual AI post pipeline for response inspection."
  ]
};


verificationCases["security.jwt-generate"] = ["Issue a token from bounded claims using an explicitly granted key.", "Try overriding issuer/expiry, then revoke the exact policy consumer.", "Verify pinned issuer/audience/expiry; caller override is 400 and missing/denied key is 503."];
verificationCases["security.jwt-decode"] = ["Decode a compact signed JWT into unverified authored variables.", "Supply malformed, oversized or unsigned alg-none tokens.", "Inspect unverified claims only; decode never authenticates and invalid input is 400."];
verificationCases["security.jws-generate"] = ["Sign a bounded UTF-8 string with a granted HS256 or RS256 key.", "Revoke the grant or omit the exact revision-local policy consumer.", "Verify using the explicit corresponding key; denied material is 503."];
verificationCases["security.jws-decode"] = ["Decode a compact JWS into unverified header and base64 payload.", "Use malformed base64url, remote-key headers or alg-none.", "Confirm unverified output and 400 rejection without changing trusted identity."];
verificationCases["security.jws-verify"] = ["Verify a signed JWS using an explicitly granted key and pinned algorithm.", "Change payload/signature, use a wrong key or substitute the algorithm.", "Inspect verified output only after success; invalid signature is 401, denied key is 503."];
verificationCases["security.hmac"] = ["Generate or verify HS256 over a bounded authored string.", "Use a different expected signature, weak key, or revoked grant.", "Verify constant-time comparison and 401 mismatch versus 503 denied material."];
verificationCases["security.saml-generate"] = ["Generate a signed bearer Assertion for the current authenticated principal.", "Omit authentication, change required issuer/audience/recipient or revoke the key grant.", "Verify root signature, short validity and pinned recipient; no browser SSO or Portal token is issued."];
verificationCases["security.saml-verify"] = ["Verify one signed root Assertion using the explicit RSA public key.", "Tamper, wrap the assertion, change audience/recipient, expire it or reference an external URI.", "Assert 401 for invalid assertions; verified authored claims do not establish an authenticated principal."];
verificationCases["security.regex-protection"] = ["Send a bounded body/header/query value without any prohibited RE2 pattern.", "Match a prohibited pattern, exceed input size, or author unsupported backreferences/look-around.", "Inspect 400 matches, 413 oversize and authoring rejection for unsupported regex syntax."];
verificationCases["security.soap-validation"] = ["Validate a SOAP 1.1/1.2 envelope with one payload and optional standalone XSD.", "Send duplicate Body/payload, invalid XSD data, external entities or excessive XML depth.", "Inspect SOAP_VALIDATION_FAILED 400 and no external schema/entity retrieval."];
verificationCases["security.graphql"] = ["Validate one JSON query with correct variables against local SDL.", "Use cycles, excessive aliases/depth/fields, invalid variables, subscription or disabled introspection.", "Inspect GRAPHQL_VALIDATION_FAILED 400; no resolver or schema network call is executed."];
verificationCases["message.xslt"] = ["Transform XML with a standalone XSLT 1.0 root template.", "Try recursion, nested loops, document/import/include/extensions or excessive output.", "Inspect authoring rejection or XSLT_TRANSFORM_FAILED 400; external resources stay forbidden."];
verificationCases["integration.call"] = ["Call a same-revision Flow at proxy.request and read a field of the result variable in a later step.", "Make the Flow fail or return an oversized result and match the INTEGRATION_CALL_* code in a Proxy fault rule.", "The request message is unchanged; a Flow failure keeps the Flow's error status (a 422 rejection stays 422) with its code or INTEGRATION_CALL_FAILED; INTEGRATION_CALL_RESULT_TOO_LARGE and INTEGRATION_CALL_UNAVAILABLE return 500."];
verificationCases["message.log"] = ["Attach a static event at post.client and complete a real HTTP response.", "Exercise a backend rejection and isolated runtime sink failure.", "Inspect correlation/status/stage only; no payload capture, response mutation or transactional audit guarantee."];
verificationCases["traffic.cache-lookup"] = ["Read a populated bounded JSON value using the authenticated principal scope.", "Change principal/tenant/fleet/bundle or look up a missing key.", "A miss clears stale output and sets hit false; Redis outage is 503 with no local fallback."];
verificationCases["traffic.cache-populate"] = ["Populate a bounded JSON value with a 1–86400 second TTL and explicit backend.", "Exceed value/key bounds or try memory mode in a clustered runtime.", "Verify exact scope isolation, 400 invalid values and no cross-cache invalidation collision."];
verificationCases["traffic.cache-invalidate"] = ["Invalidate one named response cache or explicit cacheKind value namespace.", "Race a previously admitted fill against invalidation or isolate Redis failure.", "Stale fills cannot restore invalidated generations; unavailable invalidation is 503."];
verificationCases["quota.reset"] = ["Refund bounded units of the current authenticated user quota after a 2xx response.", "Use a global quota, forged identity, failed response or another principal.", "Counters floor at zero within current user-period identity; no cross-principal or financial refund."];

verificationCases["auth.basic-encode"] = ["Attach to a native Target request with granted Value/Secret bindings.", "Skip/detach the policy or revoke its exact consumer grant.", "Confirm backend Authorization only when executed; denied material fails closed and never appears in trace or source."];

export function generatePolicyPages(catalog, catalogSource) {
  const reference = generatePolicyReference(catalog);
  const pages = new Map();
  const icons = {
  "message.extract": "filter", "message.assign": "pen", "message.check": "check", "message.transform": "arrows-rotate",
  "auth.basic": "key",
  "auth.basic-encode": "arrow-right",
  "auth.apikey": "lock",
  "auth.jwt": "id-card",
  "auth.oauth2": "fingerprint",
  "auth.mtls": "certificate",
  "security.jsonschema": "brackets-curly",
  "config.kvm": "database",
  "rate.limit": "gauge",
  "rate.limit.fixed": "clock",
  "rate.limit.sliding": "chart-line",
  "quota": "calendar",
  "cors": "globe",
  "ip.filter": "network-wired",
  "security.request-validation": "file-shield",
  "security.sizelimit": "ruler",
  "security.threat-protection": "shield",
  "security.data-masking": "eye-slash",
  "security.waf": "wall-brick",
  "security.bot-detection": "robot",
  "security.ip-reputation": "ban",
  "traffic.concurrency-limit": "users",
  "traffic.header-transform": "sliders",
  "traffic.circuitbreaker": "bolt",
  "traffic.spike-arrest": "wave-square",
  "traffic.response-cache": "memory",
  "ai.guardrail": "brain"
};
  icons["security.jwt-generate"] = "file-signature";
  icons["security.jwt-decode"] = "file-code";
  icons["security.jws-generate"] = "signature";
  icons["security.jws-decode"] = "magnifying-glass";
  icons["security.jws-verify"] = "check-double";
  icons["security.hmac"] = "hashtag";
  icons["security.saml-generate"] = "stamp";
  icons["security.saml-verify"] = "certificate";
  icons["security.regex-protection"] = "asterisk";
  icons["security.soap-validation"] = "envelope";
  icons["security.graphql"] = "diagram-project";
  icons["message.xslt"] = "arrows-spin";
  icons["message.log"] = "receipt";
  icons["integration.call"] = "diagram-project";
  icons["traffic.cache-lookup"] = "box-open";
  icons["traffic.cache-populate"] = "box";
  icons["traffic.cache-invalidate"] = "eraser";
  icons["quota.reset"] = "rotate-left";
  for (const [type, policy] of Object.entries(catalog.policyTypes)) {
    const marker = `## \`${type}\``;
    const start = reference.indexOf(marker + '\n');
    const end = reference.indexOf('\n## ', start + marker.length);
    const configuration = reference.slice(start + marker.length, end).trim();
    const entryMarker = `### \`${type}\``;
    const entryStart = catalogSource.indexOf(entryMarker + '\n');
    if (entryStart < 0) throw new Error(`Missing reviewed catalog entry: ${type}`);
    const rest = catalogSource.slice(entryStart + entryMarker.length);
    const boundary = rest.search(/\n#{2,3} /);
    const behavior = (boundary < 0 ? rest : rest.slice(0, boundary)).trim();
    const aliases = Object.entries(catalog.aliases).filter(([, canonical]) => canonical === type).map(([alias]) => `\`${alias}\``);
    pages.set(policyRoute(type), [
      '---', `title: "${type} policy"`, `description: ${JSON.stringify(policy.description)}`, `icon: "${icons[type]}"`, '---', '',
      `Use this page to configure and verify \`${type}\`. Start with [policy attachment and ordering](/policies/model) when choosing scope.`, '',
      '## Before you begin', '',
      'Use a Draft bundle revision, an API operation that invokes its Flow, and authoring/deployment permissions for the selected tenant and fleet. Configure referenced providers, secrets, schemas, or backend services first. A direct Flow test bypasses inbound API policies.', '',
      '## Behavior and failure boundaries', '', behavior, '',
      '## Configuration', '', configuration, '',
      '## Compatibility and limits', '',
      aliases.length ? `Older type aliases: ${aliases.join(', ')}. Use the canonical type for new definitions.` : 'Use the canonical type shown on this page.', '',
      'Read the [configuration boundaries](/policies/configuration-reference#important-configuration-boundaries) before interpreting an editor default as enforced runtime behavior. Supported stages above do not imply every gateway exposes every hook.', '',
      '## Test the attached policy', '',
      '| Scenario | Exercise |', '|---|---|',
      `| Normal | ${verificationCases[type][0]} |`,
      `| Negative or degraded | ${verificationCases[type][1]} |`,
      `| Evidence | ${verificationCases[type][2]} |`, '',
      '1. Save the definition in the Draft, attach it at a supported stage, and inspect the effective chain.',
      '2. Run preflight, deploy to a disposable test fleet, and invoke a request that should pass the configured rule.',
      '3. Change only the input or credential relevant to this rule to exercise the documented rejection or transformation. For a limit, exceed its configured threshold; for a response transform, inspect the returned headers/body; for a cache, compare repeated eligible requests.',
      '4. Capture HTTP status, sanitized response, correlation ID, and trace stage. Compare them with the behavior section; no universal policy response envelope is assumed.',
      '5. Where a dependency exists, exercise an outage in an isolated test setup and confirm the documented fallback or rejection. Restore it before further tests.', '',
      '## Troubleshoot', '',
      'If the policy does not appear, compare the deployed revision, attachment stage/scope, enabled flag, and API test mode. If configuration fails, compare field types and referenced tenant/fleet resources. If a dependency fails, inspect the first failing trace event and runtime logs rather than changing credentials at random.', '',
      'Continue with [policy lifecycle](/policies/lifecycle), [trace inspection](/operations/traces), or [troubleshooting playbooks](/operations/troubleshooting).', ''
    ].join('\n'));
  }
  return pages;
}

if (process.argv[1] && await realpath(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const snapshot = new URL('../meta/policy-catalog.snapshot.json', import.meta.url);
  const destination = new URL('../policies/configuration-reference.mdx', import.meta.url);
  const catalog = JSON.parse(await readFile(snapshot, 'utf8'));
  await writeFile(destination, generatePolicyReference(catalog));
  const catalogSource = await readFile(new URL('../policies/catalog.mdx', import.meta.url), 'utf8');
  await mkdir(new URL('../policies/reference/', import.meta.url), {recursive: true});
  for (const [route, content] of generatePolicyPages(catalog, catalogSource)) await writeFile(new URL(`../${route}.mdx`, import.meta.url), content);
  console.log(`Generated configuration reference for ${Object.keys(catalog.policyTypes).length} policy types.`);
}
