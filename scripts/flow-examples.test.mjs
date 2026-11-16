import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {createProcessor} from '@mdx-js/mdx';
import {stripFrontmatter} from './docs-checks.mjs';
import {generatePolicyReference} from './generate-policy-reference.mjs';

// Fixtures exercise the published scripts themselves, not a second copy of their logic.
// Live plugin loading, database/broker reachability and permissions need deployed verification.
const pages = ['build/flow-js', 'build/flow-js-adapters', 'plugins/jdbc', 'plugins/kafka', 'plugins/redis'];
const examples = new Map();
for (const page of pages) {
  const source = await readFile(new URL(`../${page}.mdx`, import.meta.url), 'utf8');
  const tree = createProcessor().parse(stripFrontmatter(source));
  let heading = '';
  for (const node of tree.children) {
    if (node.type === 'heading') heading = node.children.map(part => part.value ?? '').join('');
    if (node.type === 'code' && node.lang === 'javascript') {
      const key = `${page}:${heading}`;
      if (!examples.has(key)) examples.set(key, []);
      examples.get(key).push(node.value);
    }
  }
}
const normalize = value => JSON.parse(JSON.stringify(value));
function run(page, heading, {body = {}, queryParams = {}, adapters = {}, http = {}, extra = {}, index = 0} = {}) {
  const source = examples.get(`${page}:${heading}`)?.[index];
  assert.ok(source, `Missing published example ${page}:${heading} #${index}`);
  const response = {status: 200, headers: {}, json(value) {this.body = normalize(value);},
    setHeader(name, value) {this.headers[name] = value;}};
  const request = {body, queryParams, getQueryParam(name) {return queryParams[name];},
    getPathParam() {return undefined;}, getHeader() {return undefined;}};
  new vm.Script(`(function() {\n${source}\n})()`, {filename: `${page}.mdx`}).runInNewContext({
    request, response, adapters, http, input: body, flow: {correlationId: 'docs-test-correlation'},
    console: {log() {}, warn() {}, error() {}}, ...extra
  }, {timeout: 1000});
  return response;
}
function unexpectedCall() {throw new Error('Unexpected backend call');}

test('all published Flow JS and module bodies compile', () => {
  let count = 0;
  for (const [key, blocks] of examples) for (const source of blocks) {
    new vm.Script(`(function() {\n${source}\n})()`, {filename: key});
    count++;
  }
  assert.ok(count >= 20, `Expected complete example coverage, found ${count}`);
});

test('JDBC query binds validated inputs and handles empty rows', () => {
  const calls = [];
  const adapters = {queryJson(alias, options) {calls.push(normalize({alias, options})); return [{id: 101}];}};
  const result = run('plugins/jdbc', 'Query rows with bound parameters', {queryParams: {status: 'OPEN', limit: '2'}, adapters});
  assert.deepEqual(result.body, {count: 1, data: [{id: 101}]});
  assert.equal(calls[0].alias, 'wasl-jdbc');
  assert.equal(calls[0].options.connection, 'ordersDb');
  assert.deepEqual(calls[0].options.params, ['OPEN', 2]);
  assert.ok(calls[0].options.sql.includes('status = ?'));
  for (const queryParams of [{status: "OPEN' OR 1=1 --"}, {limit: '0'}, {limit: '101'}, {limit: '2.5'}]) {
    assert.equal(run('plugins/jdbc', 'Query rows with bound parameters', {queryParams,
      adapters: {queryJson: unexpectedCall}}).status, 400);
  }
  assert.deepEqual(run('plugins/jdbc', 'Query rows with bound parameters', {adapters: {queryJson() {return [];}}}).body,
    {count: 0, data: []});
});

test('JDBC update uses mutation result and distinguishes missing row from invalid input', () => {
  const body = {orderId: 101, status: 'SHIPPED'};
  const adapters = {update(alias, options) {
    assert.equal(alias, 'wasl-jdbc');
    assert.deepEqual(normalize(options.params), ['SHIPPED', 101]);
    return {updated: 1, success: true};
  }};
  assert.deepEqual(run('plugins/jdbc', 'Update a row', {body, adapters}).body,
    {updated: 1, orderId: 101, status: 'SHIPPED'});
  assert.equal(run('plugins/jdbc', 'Update a row', {body, adapters: {update() {return {updated: 0, success: true};}}}).status, 404);
  assert.equal(run('plugins/jdbc', 'Update a row', {body: {orderId: 101, status: 'INVALID'},
    adapters: {update: unexpectedCall}}).status, 400);
});

test('Kafka publish uses a keyed JSON payload and ACK attributes', () => {
  const body = {orderId: 101, eventId: 'docs-event-101'};
  let published;
  const adapters = {invoke(alias, options) {
    assert.equal(alias, 'wasl-kafka'); published = normalize(options);
    return {attributes: {status: 'ACK', topic: options.topic, partition: 0, offset: 42}};
  }};
  assert.deepEqual(run('plugins/kafka', 'Publish a keyed JSON event', {body, adapters}).body,
    {eventId: body.eventId, topic: 'wasl.docs.orders', partition: 0, offset: 42});
  assert.equal(published.connection, 'ordersProducer');
  assert.equal(published.operation, 'produce');
  assert.equal(published.key, '101');
  assert.deepEqual(JSON.parse(published.payload), {...body, type: 'order.changed', correlationId: 'docs-test-correlation'});
  assert.equal(run('plugins/kafka', 'Publish a keyed JSON event', {body: {orderId: 101},
    adapters: {invoke: unexpectedCall}}).status, 400);
  assert.throws(() => run('plugins/kafka', 'Publish a keyed JSON event', {body,
    adapters: {invoke() {return {attributes: {status: 'FAILED'}};}}}), /not acknowledge/);
  assert.throws(() => run('plugins/kafka', 'Publish a keyed JSON event', {body,
    adapters: {invoke() {throw new Error('Broker unavailable');}}}), /Broker unavailable/);
});

test('bounded Kafka consume decodes each record body and accepts empty polls', () => {
  const record = {topic: 'wasl.docs.orders', partition: 0, offset: 42, key: '101', payload: '{"orderId":101}'};
  const adapters = {invoke(alias, options) {
    assert.equal(alias, 'wasl-kafka'); assert.equal(options.connection, 'ordersReader');
    assert.equal(options.operation, 'consume'); assert.equal(options.maxMessages, 5);
    return {payload: [record], attributes: {count: 1}};
  }};
  const result = run('plugins/kafka', 'Perform a bounded consume', {adapters});
  assert.deepEqual(result.body.records[0].event, {orderId: 101});
  assert.equal(result.body.count, 1);
  assert.deepEqual(run('plugins/kafka', 'Perform a bounded consume', {adapters: {
    invoke() {return {payload: [], attributes: {count: 0}};}}}).body, {count: 0, records: []});
});

test('Redis recipes use operation-specific parameters and attributes', () => {
  const body = {orderId: 101, status: 'OPEN'};
  const adapters = {invoke(alias, options) {
    assert.equal(alias, 'wasl-redis'); assert.equal(options.connection, 'ordersCache');
    assert.equal(options.operation, 'set'); assert.equal(options.key, 'order:101');
    assert.equal(options.ttlSeconds, 60); assert.equal(options.payload, undefined);
    assert.deepEqual(JSON.parse(options.value), body);
    return {attributes: {stored: true}};
  }};
  assert.deepEqual(run('plugins/redis', 'Store a JSON document', {body, adapters}).body, {stored: true, orderId: 101});
  assert.equal(run('plugins/redis', 'Store a JSON document', {body: {orderId: -1}, adapters: {invoke: unexpectedCall}}).status, 400);
  const queryParams = {orderId: '101'};
  assert.deepEqual(run('plugins/redis', 'Read a JSON document', {queryParams,
    adapters: {invoke() {return {attributes: {value: JSON.stringify(body)}};}}}).body, {order: body});
  assert.equal(run('plugins/redis', 'Read a JSON document', {queryParams,
    adapters: {invoke() {return {attributes: {value: null}};}}}).status, 404);
  assert.deepEqual(run('plugins/redis', 'Delete one key', {body,
    adapters: {invoke(alias, options) {assert.equal(options.operation, 'delete'); return {attributes: {deleted: 0}};}}}).body,
    {deleted: 0, orderId: 101});
  assert.deepEqual(run('plugins/redis', 'Increment a counter', {adapters: {invoke(alias, options) {
    assert.equal(options.operation, 'incr'); assert.equal(options.by, 1); return {attributes: {value: 2}};}}}).body, {count: 2});
  assert.deepEqual(run('plugins/redis', 'Publish to a channel', {adapters: {invoke(alias, options) {
    assert.equal(options.operation, 'publish'); assert.equal(JSON.parse(options.message).correlationId, 'docs-test-correlation');
    return {attributes: {receivers: 0}};}}}).body, {receivers: 0});
});

test('cache-aside returns hits without SQL and recovers only optional cache failures', () => {
  const page = 'build/flow-js-adapters'; const heading = 'Cache-aside database read';
  const queryParams = {orderId: '101'}; const order = {id: 101, status: 'OPEN'};
  const hit = run(page, heading, {queryParams, adapters: {queryJson: unexpectedCall,
    invoke() {return {attributes: {value: JSON.stringify(order)}};}}});
  assert.deepEqual(hit.body, {source: 'cache', order});
  const operations = [];
  const miss = run(page, heading, {queryParams, adapters: {queryJson() {return [order];},
    invoke(alias, options) {operations.push(options.operation); return {attributes: {value: null, stored: true}};}}});
  assert.deepEqual(miss.body, {source: 'database', cacheStored: true, order});
  assert.deepEqual(operations, ['get', 'set']);
  const outage = run(page, heading, {queryParams, adapters: {queryJson() {return [order];},
    invoke() {throw new Error('Cache unavailable');}}});
  assert.deepEqual(outage.body, {source: 'database', cacheStored: false, order});
  assert.throws(() => run(page, heading, {queryParams, adapters: {
    queryJson() {throw new Error('Database unavailable');}, invoke() {return {attributes: {value: null}};}}}), /Database unavailable/);
  assert.equal(run(page, heading, {queryParams, adapters: {queryJson() {return [];},
    invoke() {return {attributes: {value: null}};}}}).status, 404);
});

test('database-to-event recipe does not publish a missing row', () => {
  const page = 'build/flow-js-adapters'; const heading = 'Read an order and publish an event';
  const body = {orderId: 101, eventId: 'docs-event-101'};
  assert.equal(run(page, heading, {body, adapters: {queryJson() {return [];}, invoke: unexpectedCall}}).status, 404);
  const order = {id: 101, status: 'OPEN'};
  const response = run(page, heading, {body, adapters: {queryJson() {return [order];}, invoke(alias, options) {
    assert.equal(alias, 'wasl-kafka');
    assert.deepEqual(JSON.parse(options.payload), {eventId: body.eventId, order, correlationId: 'docs-test-correlation'});
    return {attributes: {status: 'ACK', topic: options.topic, offset: 42}};
  }}});
  assert.deepEqual(response.body, {eventId: body.eventId, topic: 'wasl.docs.orders', offset: 42});
});

test('greeting validates body shape and named target distinguishes upstream failures', () => {
  const page = 'build/flow-js';
  assert.equal(run(page, 'Validate input and return a useful response', {body: {name: 42}}).status, 400);
  const greeting = run(page, 'Validate input and return a useful response', {body: {name: ' Ada '}});
  assert.equal(greeting.body.message, 'Hello, Ada');
  assert.equal(greeting.headers['x-correlation-id'], 'docs-test-correlation');
  const queryParams = {customerId: 'CUSTOMER-1'};
  for (const [status, expected] of [[200, 200], [404, 404], [503, 502]]) {
    assert.equal(run(page, 'Call a named HTTP target', {queryParams, http: {get(alias, options) {
      assert.equal(alias, 'crm-target'); assert.equal(options.path, '/customers/CUSTOMER-1');
      return {status, body: {id: 'CUSTOMER-1'}};
    }}}).status, expected);
  }
});

test('generated policy reference includes every current snapshot field and template', async () => {
  const snapshot = JSON.parse(await readFile(new URL('../meta/policy-catalog.snapshot.json', import.meta.url), 'utf8'));
  const document = await readFile(new URL('../policies/configuration-reference.mdx', import.meta.url), 'utf8');
  assert.equal(document, generatePolicyReference(snapshot), 'Run npm run generate:policies after changing the snapshot/generator');
  assert.equal(Object.keys(snapshot.policyTypes).length, 48);
  assert.equal(snapshot.policyTypes['config.kvm'], undefined);
  for (const [type, policy] of Object.entries(snapshot.policyTypes)) {
    assert.ok(document.includes(`## \`${type}\``), `Missing ${type}`);
    for (const field of policy.fields) assert.ok(document.includes(`| \`${field.name}\` |`), `Missing ${type}.${field.name}`);
    assert.ok(document.includes(JSON.stringify(policy.example, null, 2)), `Missing ${type} template`);
  }
});
