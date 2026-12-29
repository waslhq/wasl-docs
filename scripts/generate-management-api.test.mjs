import test from 'node:test';
import assert from 'node:assert/strict';
import {generate, mdx, slug} from './generate-management-api.mjs';

const spec = {
  tags: [{name: 'Release approvals'}, {name: 'Bundles'}],
  paths: {
    '/tenants/{tenant}/bundles/{bundle}': {
      parameters: [{$ref: '#/components/parameters/Tenant'}],
      get: {operationId: 'getBundle', tags: ['Bundles'], summary: 'Get a bundle', 'x-wasl-action': 'read',
        description: 'Returns `{bundle}` with {braces} <and> tags.',
        responses: {'200': {description: 'The bundle.', content: {'application/json': {schema: {$ref: '#/components/schemas/Bundle'}}}},
          '404': {description: 'Missing.'}}}
    },
    '/tenants/{tenant}/bundles/{bundle}/releaseApprovals': {
      post: {operationId: 'requestReleaseApproval', tags: ['Release approvals'], summary: 'Request approval', 'x-wasl-action': 'approval',
        parameters: [{name: 'Idempotency-Key', in: 'header', schema: {type: 'string'}}],
        requestBody: {required: true, content: {'application/json': {schema: {type: 'object', required: ['fleet'],
          properties: {fleet: {type: 'string'}, revision: {type: 'integer', minimum: 1}}}}}},
        responses: {'201': {description: 'Created.'}}}
    }
  },
  components: {
    parameters: {Tenant: {name: 'tenant', in: 'path', required: true, description: 'Tenant slug.', schema: {type: 'string'}}},
    schemas: {Bundle: {type: 'object', required: ['name'], properties: {name: {type: 'string'},
      placements: {type: 'array', items: {type: 'object', properties: {fleet: {type: 'string', enum: ['a', 'b']}}}}}}}
  }
};

test('one page per operation, routed by tag and operation', () => {
  const {pages} = generate(spec);
  assert.deepEqual([...pages.keys()].sort(), [
    'api-reference/management/bundles/get-bundle',
    'api-reference/management/release-approvals/request-release-approval']);
});

test('navigation keeps the hand-written pages first and follows tag order', () => {
  const {navigation} = generate(spec);
  assert.deepEqual(navigation.pages.slice(0, 2), ['api-reference/management/overview', 'api-reference/management/tasks']);
  assert.deepEqual(navigation.pages.slice(2).map(group => group.group), ['Release approvals', 'Bundles']);
});

test('an operation page carries its request, fields, errors, access and example', () => {
  const page = generate(spec).pages.get('api-reference/management/bundles/get-bundle');
  assert.match(page, /description: "GET \/mgmt\/v1\/tenants\/\{tenant\}\/bundles\/\{bundle\}"/);
  assert.match(page, /<ParamField path="tenant" type="string" required>/);
  assert.match(page, /<ResponseField name="placements\[\]\.fleet" type="string">\n {2}One of: `a`, `b`\./);
  assert.match(page, /\| `404` \| Missing\. \|/);
  assert.match(page, /## Access\n\nAny role in the tenant/);
  assert.match(page, /<ResponseExample>/);
  assert.match(page, /<Tabs>/);
  assert.match(page, /<Tab title="Node\.js">/);
  assert.match(page, /<Tab title="Python">/);
  assert.match(page, /curl -s "\$WASL\/mgmt\/v1\/tenants\/acme\/bundles\/orders-api"/);
  assert.match(page, /Returns `\{bundle\}` with &#123;braces&#125; &lt;and&gt; tags\./);
});

test('a write shows its body fields and a sample body from the required fields', () => {
  const page = generate(spec).pages.get('api-reference/management/release-approvals/request-release-approval');
  assert.match(page, /<ParamField body="fleet" type="string" required \/>/);
  assert.match(page, /Minimum 1\./);
  assert.match(page, /-H "Idempotency-Key: \$\(uuidgen\)"/);
  assert.match(page, /-d '\{"fleet":"prod"\}'/);
});

test('an operation without a tag is refused', () => {
  assert.throws(() => generate({paths: {'/x': {get: {operationId: 'x', responses: {}}}}}), /one tag/);
});

test('helpers', () => {
  assert.equal(slug('MCP'), 'mcp');
  assert.equal(slug('listAiRoutes'), 'list-ai-routes');
  assert.equal(mdx('a `{b}` {c}'), 'a `{b}` &#123;c&#125;');
});
