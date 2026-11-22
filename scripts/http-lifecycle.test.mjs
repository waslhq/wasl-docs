import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const guide = await readFile(new URL('../tutorials/http-api.mdx', import.meta.url), 'utf8');
const scripts = [...guide.matchAll(/```javascript\n([\s\S]*?)```/g)].map(match => match[1]);

function execute(script, bindings = {}) {
  const response = {
    status: 200,
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    json(value) { this.body = JSON.parse(JSON.stringify(value)); }
  };
  new vm.Script(script).runInNewContext({response, ...bindings}, {timeout: 1000});
  return response;
}

test('HTTP tutorial and quickstart agree on the routed baseline; direct mode lacks route parameters', async () => {
  const quickstart = await readFile(new URL('../quickstart/create-api.mdx', import.meta.url), 'utf8');
  const quickstartScript = quickstart.match(/```javascript\n([\s\S]*?)```/)[1];
  for (const script of [scripts[0], quickstartScript]) {
    const routed = execute(script, {request: {pathParams: {id: '123'}}});
    assert.equal(routed.status, 200);
    assert.deepEqual(routed.body, {id: '123', status: 'accepted', source: 'flow'});
    const direct = execute(script, {request: {path: '/orders/123', pathParams: {id: null}}});
    assert.equal(direct.status, 200);
    assert.equal(direct.body.status, 'accepted');
    assert.equal(direct.body.id, null, 'A direct fixture must not invent route extraction');
  }
});

test('HTTP target example encodes a path segment and preserves the upstream error status', () => {
  let call;
  const response = execute(scripts[1], {
    request: {pathParams: {id: 'a/b ?'}, queryParams: {include: 'items'}},
    http: {get(target, options) {
      call = {target, options};
      return {status: 404, body: {error: 'Order not found'}};
    }}
  });
  assert.equal(call.target, 'orders-target');
  assert.equal(call.options.path, '/orders/a%2Fb%20%3F');
  assert.equal(call.options.query.include, 'items');
  assert.equal(response.status, 404);
  assert.deepEqual(response.body, {upstream: {error: 'Order not found'}});
});

test('recovery example returns a deliberate 503 with correlation evidence and no dependency calls', () => {
  const forbidden = new Proxy({}, {get() {throw new Error('Recovery example must not call a dependency');}});
  const response = execute(scripts[2], {
    flow: {correlationId: 'synthetic-recovery-id'}, http: forbidden, adapters: forbidden
  });
  assert.equal(response.status, 503);
  assert.equal(response.headers['x-correlation-id'], 'synthetic-recovery-id');
  assert.deepEqual(response.body, {
    error: 'Simulated dependency outage', source: 'recovery-exercise', correlationId: 'synthetic-recovery-id'
  });
});
