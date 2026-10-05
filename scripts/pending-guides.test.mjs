import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {createProcessor} from '@mdx-js/mdx';
import {stripFrontmatter} from './docs-checks.mjs';

// Check the actual entry scripts without a wrapper that could hide an invalid top-level return.
// Envelopes below are fixtures; backend connectivity, ACLs and delivery remain separate checks.
const connectorPages = ['mongodb', 'rabbitmq', 'object-storage', 'mqtt', 'opensearch',
  'pgvector', 'aws-messaging', 'declarative'];
const scripts = new Map();
for (const page of [...connectorPages.map(name => `plugins/${name}`), 'build/flow-reference',
  'operations/worker-schedules']) {
  const source = await readFile(new URL(`../${page}.mdx`, import.meta.url), 'utf8');
  scripts.set(page, createProcessor().parse(stripFrontmatter(source)).children
    .filter(node => node.type === 'code' && node.lang === 'javascript').map(node => node.value));
}
const normalize = value => JSON.parse(JSON.stringify(value));
test('new guide entry scripts compile directly without a synthetic function wrapper', () => {
  let count = 0;
  for (const [page, blocks] of scripts) for (const source of blocks) {
    new vm.Script(source, {filename: `${page}.mdx`});
    count++;
  }
  assert.ok(count >= 12, `Expected connector, binding and Worker examples; found ${count}`);
});

const fixtures = {
  mongodb: {alias: 'wasl-mongodb', operations: ['insert', 'find'],
    payloads: [{insertedId: 'docs-order-1'}, {documents: [{_id: 'docs-order-1', status: 'NEW'}]}],
    expected: {inserted: {insertedId: 'docs-order-1'}, orders: [{_id: 'docs-order-1', status: 'NEW'}]}},
  rabbitmq: {alias: 'wasl-rabbitmq', operations: ['publish', 'consume', 'ack'],
    payloads: [{published: true}, {messages: [{messageId: 'message-1'}], count: 1}, {acknowledged: true}],
    expected: {published: true, count: 1}},
  'object-storage': {alias: 'wasl-object-storage', operations: ['put', 'get'],
    payloads: [{stored: true}, {demoId: 'docs-order-1', status: 'NEW'}],
    expected: {stored: true, order: {demoId: 'docs-order-1', status: 'NEW'}}},
  mqtt: {alias: 'wasl-mqtt', operations: ['publish'], payloads: [{published: true}],
    expected: {published: true}},
  opensearch: {alias: 'wasl-opensearch', operations: ['index', 'get'],
    payloads: [{result: 'created'}, {_source: {status: 'NEW', total: 12.5}}],
    expected: {indexResult: {result: 'created'}, document: {_source: {status: 'NEW', total: 12.5}}}},
  pgvector: {alias: 'wasl-pgvector', operations: ['createCollection', 'upsert', 'query'],
    payloads: [{created: true}, {upserted: 1}, {matches: [{id: 'docs-order-1', score: 1}]}],
    expected: {matches: [{id: 'docs-order-1', score: 1}]}},
  'aws-messaging': {alias: 'wasl-aws-messaging', operations: ['send', 'receive', 'deleteMessage'],
    payloads: [{messageId: 'message-1'}, {messages: [{receiptHandle: 'receipt-1'}]}, {deleted: true}],
    expected: {messageId: 'message-1', count: 1}},
  declarative: {alias: 'wasl-orders-demo', operations: ['getOrder'],
    payloads: [{id: 'docs-order-1'}], expected: {id: 'docs-order-1'}}
};
for (const [name, fixture] of Object.entries(fixtures)) {
  test(`${name} guide consumes real-shaped envelopes and leaves required failures visible`, () => {
    const source = scripts.get(`plugins/${name}`)[0];
    const calls = [];
    let actual;
    new vm.Script(source).runInNewContext({adapters: {invoke(alias, options) {
      const index = calls.length;
      assert.equal(alias, fixture.alias);
      assert.equal(options.operation, fixture.operations[index]);
      calls.push(normalize(options));
      return {statusCode: 200, headers: {}, attributes: {}, payload: fixture.payloads[index]};
    }}, response: {json(value) {actual = normalize(value);}}}, {timeout: 1000});
    assert.deepEqual(actual, fixture.expected);
    assert.equal(calls.length, fixture.operations.length);
    if (name === 'rabbitmq') {
      assert.equal(calls[1].autoAck, false);
      assert.equal(calls[2].messageId, 'message-1');
      assert.equal(calls[1].connection, calls[2].connection);
    }
    if (name === 'aws-messaging') assert.equal(calls[2].receiptHandle, 'receipt-1');
    assert.throws(() => new vm.Script(source).runInNewContext({adapters: {invoke() {
      throw new Error('Required connector unavailable');
    }}, response: {json() {throw new Error('Must not emit success');}}}, {timeout: 1000}),
    /Required connector unavailable/);
  });
}
