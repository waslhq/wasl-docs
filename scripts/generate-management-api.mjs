import {readFile, writeFile, mkdir, rm} from 'node:fs/promises';
import {join, resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {parse} from 'yaml';

// Generates one reference page per Management API operation from Wasl's OpenAPI description,
// grouped by tag in the Reference tab. Run after any change to management-v1.yaml:
//   node scripts/generate-management-api.mjs --wasl-root ..
export const SPEC_PATH = 'studio-control/src/main/resources/openapi/management-v1.yaml';
export const PROFILE = 'management-api';
const ROOT = 'api-reference/management';
const GROUP = 'Management API';
const HAND_WRITTEN = [`${ROOT}/overview`, `${ROOT}/tasks`];
const METHODS = ['get', 'post', 'put', 'patch', 'delete'];
const MAX_DEPTH = 3;
// Each page in a navigation group needs its own icon; the method badge carries the meaning.
const ICONS = ['file-search', 'square-pen', 'trash-2', 'file-text', 'list', 'play', 'rotate-ccw', 'history', 'check',
  'x', 'key-round', 'link', 'shield', 'refresh-cw', 'archive', 'upload', 'download', 'eye'];

const ACCESS = {
  read: 'Any role in the tenant. An automation principal sees only the bundles and fleets its rules name.',
  author: 'Authoring access to the bundle. An automation principal needs a **Bundle source** rule naming the bundle.',
  preflight: 'Release access for the bundle and fleet. An automation principal needs a release rule for this action.',
  deploy: 'Release access for the bundle and fleet. An automation principal needs a release rule for this action. The fleet may also require an approved release request.',
  rollback: 'Release access for the bundle and fleet. An automation principal needs a release rule for this action. The fleet may also require an approved release request.',
  undeploy: 'Release access for the bundle and fleet. An automation principal needs a release rule for this action.',
  approval: 'Release access for the bundle. Automation principals can request approvals but never decide them.',
  publish: 'Your role, as in Studio\'s **Distribution** screens. An automation principal needs a `publishing` rule.',
  configure: 'Your role, as in **Operate → Configuration**. An automation principal needs a `configuration` rule for the fleet.',
  observe: 'A personal access token. Automation principals are refused. The audit log needs a tenant administrator.',
  ai: 'Your role and AI route release access, as in Studio. An automation principal needs `ai-route` rules for the route and action.',
  mcp: 'Your role, as in Studio. An automation principal needs an `mcp` rule.',
  event: 'Your role; changes need a tenant administrator. An automation principal needs `event-endpoint` rules for the endpoint and action.'
};

const SAMPLES = {tenant: 'acme', bundle: 'orders-api', revision: '3', fleet: 'prod', product: 'orders', plan: 'default',
  name: 'orders.region', target: 'orders-backend', route: 'support-chat', server: 'support-tools', agent: 'triage-bot',
  endpoint: 'orders', report: 'trafficSummary'};

// Exact bodies for the most used writes, the same as the worked examples on the Common tasks page.
const BODIES = {
  deployRevision: {expectedCurrentRevision: 2},
  rollbackDeployment: {expectedFromRevision: 3, expectedToRevision: 2},
  createProduct: {name: 'Orders', slug: 'orders', productType: 'rest'},
  createPlan: {quota: {requestLimit: 1000, requestEvery: 1, period: 'minute'}},
  issueCredential: {type: 'api_key', products: [{productId: '<product-id>', planId: '<plan-id>'}]},
  putValue: {schema: {type: 'string'}, source: 'managed', value: 'eu-west-1'},
  putSecret: {schema: {type: 'string'}, source: 'managed', value: '<secret material>'},
  createMcpServer: {slug: 'support-tools', apiFleet: 'prod', mcpFleet: 'mcp-prod',
    apis: [{bundle: 'support', ref: 'GET /tickets'}]},
  putMcpAgentGrant: {allowed: ['*'], denied: ['refunds']},
  deployEventEndpoint: {expectedCurrentRevision: 3}
};

export const slug = value => String(value).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Escapes MDX-significant characters outside inline code spans and fenced blocks.
export function mdx(text) {
  return String(text ?? '').trim().split(/(```[\s\S]*?```|`[^`\n]*`)/g).map((part, i) => i % 2 ? part
    : part.replaceAll('{', '&#123;').replaceAll('}', '&#125;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'))
    .join('');
}
const attr = value => String(value).replaceAll('"', '&quot;');

function resolver(spec) {
  return node => {
    let current = node;
    for (let guard = 0; current?.$ref && guard < 10; guard++) {
      const path = current.$ref.replace(/^#\//, '').split('/');
      current = path.reduce((value, key) => value?.[key], spec);
    }
    return current ?? {};
  };
}

function typeOf(schema, deref) {
  const s = deref(schema);
  if (s.type === 'array') {
    const item = deref(s.items);
    const name = s.items?.$ref?.split('/').pop();
    return `array of ${name ?? typeOf(item, deref)}`;
  }
  if (s.type === 'object' || s.properties) return s.properties ? 'object' : 'map';
  const type = Array.isArray(s.type) ? s.type.filter(t => t !== 'null').join(' | ') : s.type ?? 'any';
  return s.format ? `${type} (${s.format})` : type;
}

function details(schema, deref) {
  const s = deref(schema);
  const own = schema?.description ?? s.description;
  const parts = own ? [mdx(own)] : [];
  if (s.enum) parts.push(`One of: ${s.enum.map(v => `\`${v}\``).join(', ')}.`);
  if (s.default !== undefined) parts.push(`Default: \`${JSON.stringify(s.default)}\`.`);
  const range = [s.minimum !== undefined && `minimum ${s.minimum}`, s.maximum !== undefined && `maximum ${s.maximum}`,
    s.maxLength !== undefined && `at most ${s.maxLength} characters`, s.maxItems !== undefined && `at most ${s.maxItems} items`]
    .filter(Boolean);
  if (range.length) parts.push(`${range.join(', ').replace(/^./, c => c.toUpperCase())}.`);
  if (s.readOnly) parts.push('Read-only.');
  return parts.join(' ');
}

// Flattens an object schema into dotted field rows (`deployment.rollout.state`, `runtimes[].id`).
function fields(schema, deref, prefix = '', depth = 0, seen = new Set()) {
  const s = deref(schema);
  const props = s.type === 'array' ? null : s.properties;
  if (!props) return [];
  const rows = [];
  for (const [name, child] of Object.entries(props)) {
    const path = `${prefix}${name}`;
    const c = deref(child);
    rows.push({path, type: typeOf(child, deref), required: (s.required ?? []).includes(name), text: details(child, deref)});
    if (depth + 1 >= MAX_DEPTH) continue;
    const ref = child.$ref ?? (c.type === 'array' ? c.items?.$ref : undefined);
    if (ref && seen.has(ref)) continue;
    const next = new Set(seen); if (ref) next.add(ref);
    if (c.type === 'array') rows.push(...fields(c.items, deref, `${path}[].`, depth + 1, next));
    else if (c.properties) rows.push(...fields(child, deref, `${path}.`, depth + 1, next));
  }
  return rows;
}

const field = (kind, row) => {
  const open = `<${kind} ${kind === 'ParamField' ? 'body' : 'name'}="${attr(row.path)}" type="${attr(row.type)}"${row.required ? ' required' : ''}`;
  return row.text ? [`${open}>`, `  ${row.text}`, `</${kind}>`].join('\n') : `${open} />`;
};

// A small request body built from the required fields, so the example shows the body's shape.
export function sampleBody(schema, deref, depth = 0) {
  const s = deref(schema);
  if (s.example !== undefined) return s.example;
  if (s.enum) return s.enum[0];
  if (s.type === 'array') return depth < 2 ? [sampleBody(s.items, deref, depth + 1)] : [];
  if (s.type === 'object' || s.properties) {
    const names = Object.keys(s.properties ?? {});
    const chosen = (s.required ?? []).length ? s.required : names.slice(0, 2);
    return Object.fromEntries(chosen.filter(name => s.properties?.[name] && depth < 3)
      .map(name => [name, s.properties[name] && deref(s.properties[name]).type === 'string' && !deref(s.properties[name]).enum
        ? `<${name}>` : sampleBody(s.properties[name], deref, depth + 1)]));
  }
  if (s.type === 'integer' || s.type === 'number') return s.minimum ?? 1;
  if (s.type === 'boolean') return true;
  return '<value>';
}

function example(method, path, params, body, deref, operationId) {
  const url = path.replace(/\{(\w+)\}/g, (_, name) => SAMPLES[name] ?? `{${name}}`);
  const lines = [`curl -s${method === 'GET' ? '' : ` -X ${method}`} "$WASL/mgmt/v1${url}"`,
    '  -H "Authorization: Bearer ${WASL_TOKEN}"'];
  for (const p of params.filter(p => p.in === 'header' && p.required)) lines.push(`  -H "${p.name}: \${${p.name === 'If-Match' ? 'ETAG' : p.name.toUpperCase().replaceAll('-', '_')}}"`);
  if (params.some(p => p.name === 'Idempotency-Key')) lines.push('  -H "Idempotency-Key: $(uuidgen)"');
  if (body) {
    const type = Object.keys(body.content ?? {})[0] ?? 'application/json';
    lines.push(`  -H 'Content-Type: ${type}'`);
    const sample = BODIES[operationId] ?? body.content?.[type]?.example ?? sampleBody(body.content?.[type]?.schema, deref);
    if (type === 'application/json') lines.push(`  -d '${JSON.stringify(sample)}'`);
    else lines.push('  --data-binary @bundle.zip');
  }
  return ['```bash', lines.join(' \\\n'), '```'].join('\n');
}

export function operations(spec) {
  const list = [];
  for (const [path, item] of Object.entries(spec.paths ?? {})) {
    for (const method of METHODS) {
      const op = item[method];
      if (op) list.push({path, method: method.toUpperCase(), op, shared: item.parameters ?? []});
    }
  }
  return list;
}

export function renderOperation(spec, {path, method, op, shared}, icon = ICONS[0]) {
  const deref = resolver(spec);
  const params = [...shared, ...(op.parameters ?? [])].map(deref);
  const out = ['---', `title: "${attr(op.summary ?? op.operationId)}"`, `description: "${method} /mgmt/v1${path}"`,
    `icon: "${icon}"`, '---', ''];
  if (op.description) out.push(mdx(op.description), '');
  out.push('## HTTP request', '', '```http', `${method} https://{studioHost}/mgmt/v1${path}`, '```', '');
  for (const [where, title] of [['path', 'Path parameters'], ['query', 'Query parameters'], ['header', 'Headers']]) {
    const group = params.filter(p => p.in === where);
    if (!group.length) continue;
    out.push(`## ${title}`, '');
    for (const p of group) {
      out.push(`<ParamField ${where}="${attr(p.name)}" type="${attr(typeOf(p.schema ?? {}, deref))}"${p.required ? ' required' : ''}>`,
        `  ${[mdx(p.description), details({...deref(p.schema ?? {}), description: undefined}, deref)].filter(Boolean).join(' ') || ' '}`,
        '</ParamField>', '');
    }
  }
  const body = deref(op.requestBody);
  if (op.requestBody) {
    const type = Object.keys(body.content ?? {})[0];
    const rows = fields(body.content?.[type]?.schema, deref);
    out.push('## Request body', '', type === 'application/json'
      ? (rows.length ? `A JSON object${body.required ? '' : ' (optional)'}.` : 'A JSON object.')
      : `The raw \`${type}\` content${body.required ? '' : ' (optional)'}.`, '');
    for (const row of rows) out.push(field('ParamField', row), '');
  }
  const responses = Object.entries(op.responses ?? {});
  const success = responses.filter(([code]) => /^2/.test(code));
  out.push('## Response', '');
  for (const [code, raw] of success) {
    const response = deref(raw);
    out.push(`**${code}**: ${mdx(response.description)}`, '');
    const headers = Object.entries(response.headers ?? {});
    if (headers.length) {
      out.push('| Header | Meaning |', '| --- | --- |',
        ...headers.map(([name, h]) => `| \`${name}\` | ${mdx(deref(h).description).replaceAll('\n', ' ')} |`), '');
    }
    const type = Object.keys(response.content ?? {})[0];
    const rows = type ? fields(response.content[type].schema, deref) : [];
    if (type && !rows.length && type !== 'application/json') out.push(`The body is \`${type}\`.`, '');
    for (const row of rows) out.push(field('ResponseField', row), '');
  }
  const errors = responses.filter(([code]) => !/^2/.test(code));
  if (errors.length) {
    out.push('## Errors', '', 'Errors are [problem details](/api-reference/management/overview#errors) with a stable `code`.', '',
      '| Status | When |', '| --- | --- |',
      ...errors.map(([code, raw]) => `| ${code === 'default' ? 'Other' : `\`${code}\``} | ${mdx(deref(raw).description).replaceAll('\n', ' ')} |`), '');
  }
  const action = op['x-wasl-action'];
  if (action) out.push('## Access', '', ACCESS[action] ?? `Action \`${action}\`.`, '');
  out.push('## Example', '', example(method, path, params, op.requestBody ? body : null, deref, op.operationId), '');
  return out.join('\n');
}

export function routeOf(op) {
  return `${ROOT}/${slug(op.op.tags?.[0] ?? 'other')}/${slug(op.op.operationId)}`;
}

export function navigationGroup(spec) {
  const byTag = new Map((spec.tags ?? []).map(tag => [tag.name, []]));
  for (const op of operations(spec)) {
    const tag = op.op.tags?.[0] ?? 'Other';
    if (!byTag.has(tag)) byTag.set(tag, []);
    byTag.get(tag).push(routeOf(op));
  }
  return {group: GROUP, pages: [...HAND_WRITTEN,
    ...[...byTag].filter(([, pages]) => pages.length).map(([group, pages]) => ({group, expanded: false, pages}))]};
}

export function generate(spec) {
  const pages = new Map();
  const counts = new Map();
  for (const op of operations(spec)) {
    if (!op.op.operationId || !op.op.tags?.length) throw new Error(`${op.method} ${op.path}: operationId and one tag are required`);
    const route = routeOf(op);
    if (pages.has(route)) throw new Error(`Duplicate route ${route}`);
    const tag = op.op.tags[0];
    const index = (counts.get(tag) ?? 0); counts.set(tag, index + 1);
    if (index >= ICONS.length) throw new Error(`${tag}: more operations than icons`);
    pages.set(route, renderOperation(spec, op, ICONS[index]));
  }
  return {pages, navigation: navigationGroup(spec)};
}

async function main() {
  const args = process.argv.slice(2);
  const index = args.indexOf('--wasl-root');
  const waslRoot = index >= 0 ? args[index + 1] : process.env.WASL_SOURCE_ROOT;
  if (!waslRoot) throw new Error('Supply --wasl-root /path/to/wasl or WASL_SOURCE_ROOT');
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const spec = parse(await readFile(join(waslRoot, SPEC_PATH), 'utf8'));
  const {pages, navigation} = generate(spec);

  // Replace the generated folders wholesale so removed operations disappear.
  for (const tag of spec.tags ?? []) await rm(join(root, ROOT, slug(tag.name)), {recursive: true, force: true});
  for (const [route, content] of pages) {
    await mkdir(dirname(join(root, `${route}.mdx`)), {recursive: true});
    await writeFile(join(root, `${route}.mdx`), content);
  }

  const docsPath = join(root, 'docs.json');
  const docs = JSON.parse(await readFile(docsPath, 'utf8'));
  const tab = docs.navigation.tabs.find(t => t.tab === 'Reference');
  for (const group of tab.groups) group.pages = group.pages.filter(p => typeof p !== 'string' || !p.startsWith(`${ROOT}/`));
  const existing = tab.groups.findIndex(g => g.group === GROUP);
  if (existing >= 0) tab.groups[existing] = navigation; else tab.groups.splice(1, 0, navigation);
  await writeFile(docsPath, `${JSON.stringify(docs, null, 2)}\n`);

  // Generated pages are reviewed against the spec; `--record-review` fills in their digests.
  const manifestPath = join(root, 'meta/implementation-audit.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  manifest.profiles[PROFILE] ??= {sources: [{path: SPEC_PATH}]};
  for (const route of Object.keys(manifest.pages)) {
    if (route.startsWith(`${ROOT}/`) && !HAND_WRITTEN.includes(route) && !pages.has(route)) delete manifest.pages[route];
  }
  for (const route of pages.keys()) manifest.pages[route] ??= {profiles: [PROFILE], sha256: '0'.repeat(64)};
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Generated ${pages.size} Management API operation pages. Record a review to update their digests.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {console.error(error.message); process.exitCode = 1;});
}
