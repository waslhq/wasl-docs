import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

// Execute the published script. Connector fixtures validate the contract, not live JDBC support.
const guide = await readFile(new URL('../tutorials/worker-jdbc.mdx', import.meta.url), 'utf8');
const script = new vm.Script(guide.match(/```javascript\n([\s\S]*?)```/)[1]);
function run(payload, attempt = 0) {
  let result;
  const calls = [];
  const classified = kind => reason => { throw Object.assign(new Error(reason), {kind}); };
  const context = {
    job: {payload, attempt, terminal: classified('terminal'), retryable: classified('retryable')},
    adapters: {queryJson(plugin, options) {
      calls.push({plugin, options: JSON.parse(JSON.stringify(options))});
      assert.equal(plugin, 'wasl-jdbc');
      assert.equal(options.connection, 'ordersDb');
      assert.equal((options.sql.match(/\?/g) || []).length, 3);
      return [{customer_id: options.params[0], display_name: options.params[1], country_code: options.params[2].toUpperCase()}];
    }},
    response: {json(value) { result = JSON.parse(JSON.stringify(value)); }}
  };
  try {script.runInNewContext(context, {timeout: 1000});}
  catch (error) {return {error, calls};}
  return {result, calls};
}
const normal = {customerId: 'C-42', name: ' Sara ', country: 'sa'};

test('published JDBC Worker example binds values and returns the documented customer', () => {
  const {result, calls} = run(normal);
  assert.deepEqual(result, {customer: {externalId: 'C-42', displayName: 'Sara', countryCode: 'SA'}, failedAttempts: 0});
  assert.deepEqual(calls[0].options.params, ['C-42', 'Sara', 'sa']);
  const injected = run({...normal, customerId: "C-42'; DROP TABLE customers; --"});
  assert.equal(injected.calls[0].options.sql.includes('DROP TABLE'), false);
  assert.equal(injected.calls[0].options.params[0], "C-42'; DROP TABLE customers; --");
});

test('published retry injection fails before JDBC once and then permits the operation', () => {
  const payload = {...normal, simulateTransient: true};
  const first = run(payload);
  assert.equal(first.error.kind, 'retryable');
  assert.match(first.error.message, /DOCS_TRANSIENT/);
  assert.equal(first.calls.length, 0);
  const retried = run(payload, 1);
  assert.equal(retried.result.failedAttempts, 1);
  assert.equal(retried.calls.length, 1);
});

test('published validation is terminal and does not call JDBC for missing, null, empty or malformed IDs', () => {
  for (const payload of [{}, {customerId: null}, {customerId: ''}, {customerId: '  '}, {customerId: 42}]) {
    const {error, calls} = run(payload);
    assert.equal(error.kind, 'terminal');
    assert.match(error.message, /CUSTOMER_ID_REQUIRED/);
    assert.equal(calls.length, 0);
  }
});
