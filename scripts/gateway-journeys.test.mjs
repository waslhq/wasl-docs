import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const guide = await readFile(new URL('../tutorials/flow-js-integration.mdx', import.meta.url), 'utf8');
const scripts = [...guide.matchAll(/```javascript\n([\s\S]*?)```/g)].map(match => match[1]);
assert.equal(scripts.length, 2, 'The tutorial must contain the complete lookup and update scripts');

function run(index, request, adapters) {
  const response = {
    status: 200,
    headers: {},
    setHeader(name, value) {this.headers[name] = value;},
    json(value) {this.body = JSON.parse(JSON.stringify(value));}
  };
  new vm.Script(scripts[index]).runInNewContext({request, adapters, response}, {timeout: 1000});
  return response;
}

const forbidden = new Proxy({}, {get() {throw new Error('Invalid input must not call JDBC');}});

test('published lookup maps JDBC columns and binds the validated ID', () => {
  const calls = [];
  const result = run(0, {pathParams: {id: '101'}}, {
    queryJson(plugin, options) {
      calls.push({plugin, ...JSON.parse(JSON.stringify(options))});
      return [{id: 101, customer_name: 'Example customer', status: 'OPEN', amount_cents: 4999}];
    }
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, {order: {id: 101, customerName: 'Example customer', status: 'OPEN', amountCents: 4999}});
  assert.equal(calls.length, 1);
  assert.equal(calls[0].plugin, 'wasl-jdbc');
  assert.equal(calls[0].connection, 'ordersDb');
  assert.match(calls[0].sql, /FROM wasl_tutorial\.orders WHERE id = \?$/);
  assert.deepEqual(calls[0].params, [101]);
});

test('published lookup rejects malformed, direct-mode and out-of-range IDs before JDBC', () => {
  for (const id of [null, '', '0', '-1', '1.5', '1 OR 1=1', '2147483648', '9007199254740992']) {
    const result = run(0, {pathParams: {id}}, forbidden);
    assert.equal(result.status, 400, String(id));
    assert.equal(result.body.code, 'INVALID_ORDER_ID');
  }
});

test('published lookup distinguishes empty data from dependency failure', () => {
  const missing = run(0, {pathParams: {id: '999999'}}, {queryJson() {return [];}});
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, {code: 'ORDER_NOT_FOUND'});
  assert.throws(() => run(0, {pathParams: {id: '101'}}, {
    queryJson() {throw new Error('Synthetic database unavailable');}
  }), /Synthetic database unavailable/);
});

test('published update binds status and ID and uses the real updated result field', () => {
  const calls = [];
  const result = run(1, {body: {orderId: 101, status: 'SHIPPED'}}, {
    update(plugin, options) {
      calls.push({plugin, ...JSON.parse(JSON.stringify(options))});
      return {updated: 1};
    }
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, {orderId: 101, status: 'SHIPPED', updated: 1});
  assert.equal(calls.length, 1);
  assert.equal(calls[0].plugin, 'wasl-jdbc');
  assert.equal(calls[0].connection, 'ordersDb');
  assert.equal(calls[0].sql, 'UPDATE wasl_tutorial.orders SET status = ? WHERE id = ?');
  assert.deepEqual(calls[0].params, ['SHIPPED', 101]);
});

test('published update rejects wrong types and unsupported statuses without a side effect', () => {
  for (const body of [{}, {orderId: '101', status: 'SHIPPED'}, {orderId: 0, status: 'OPEN'},
    {orderId: 2147483648, status: 'OPEN'}, {orderId: 101, status: 'UNKNOWN'},
    {orderId: 101, status: null}]) {
    const result = run(1, {body}, forbidden);
    assert.equal(result.status, 400);
    assert.equal(result.body.code, 'INVALID_ORDER_STATUS');
  }
});

test('published update preserves missing-row and unknown-write failures without retry', () => {
  const missing = run(1, {body: {orderId: 999999, status: 'OPEN'}}, {update() {return {updated: 0};}});
  assert.equal(missing.status, 404);
  assert.equal(missing.body.code, 'ORDER_NOT_FOUND');
  let attempts = 0;
  assert.throws(() => run(1, {body: {orderId: 101, status: 'OPEN'}}, {
    update() {attempts++; throw new Error('Synthetic unknown write outcome');}
  }), /Synthetic unknown write outcome/);
  assert.equal(attempts, 1);
});

test('Event tutorial payload satisfies the authored supported contract and byte budget', async () => {
  const eventGuide = await readFile(new URL('../tutorials/event-endpoint.mdx', import.meta.url), 'utf8');
  const [schema, policies] = [...eventGuide.matchAll(/```json\n([\s\S]*?)```/g)].map(match => JSON.parse(match[1]));
  const produce = JSON.parse(eventGuide.match(/-d '(\{"eventId"[^\n]+)'/)[1]);
  assert.equal(schema.type, 'object');
  for (const field of schema.required) assert.ok(Object.hasOwn(produce, field), field);
  assert.ok(schema.properties.status.enum.includes(produce.status));
  assert.ok(Buffer.byteLength(JSON.stringify(produce)) <= policies.schema.maxBytes);
  assert.ok(policies.redaction.fields.includes('customerEmail'));
  assert.equal(policies.auth, undefined, 'Portal authentication must not be confused with the optional static-key policy');
  assert.equal(schema.additionalProperties, false, 'The tutorial exercises the enforced closed-object constraint');
  for (const field of Object.keys(produce)) assert.ok(Object.hasOwn(schema.properties, field), field);
  assert.equal(produce.value, undefined, 'Produce accepts the whole event, not a consume-response wrapper');
});
