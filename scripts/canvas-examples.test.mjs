import {parse} from 'yaml';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const guide = await readFile(new URL('../build/flow-canvas.mdx', import.meta.url), 'utf8');
const moduleGuide = await readFile(new URL('../build/flow-modules.mdx', import.meta.url), 'utf8');
const json = value => JSON.parse(JSON.stringify(value));

test('published Canvas mapping and Result expressions produce the documented customer', () => {
  const flow = parse(guide.match(/```yaml\n([\s\S]*?)```/)[1]);
  const mapping = flow.plan.steps.find(step => step.type === 'transform');
  const result = flow.plan.steps.at(-1);
  const input = {customerId: 'C-42', name: ' Sara ', country: 'sa'};
  const state = {};
  state[mapping.output] = new vm.Script(mapping.expression).runInNewContext({input, state}, {timeout: 1000});
  assert.deepEqual(json(new vm.Script(result.expression).runInNewContext({input, state}, {timeout: 1000})),
    {externalId: 'C-42', displayName: 'Sara', countryCode: 'SA'});
  assert.equal(result.status, 200);
});

test('published module returns normalized JSON and rejects its documented invalid input', () => {
  const exports = {};
  new vm.Script(moduleGuide.match(/```javascript\n([\s\S]*?)```/)[1]).runInNewContext({exports}, {timeout: 1000});
  assert.deepEqual(json(exports.run({customerId: 'C-42', name: ' Sara ', country: 'sa'}, {})),
    {externalId: 'C-42', displayName: 'Sara', countryCode: 'SA'});
  assert.throws(() => exports.run({}, {}), /customerId is required/);
  assert.equal(json(exports.run({customerId: 42}, {})).countryCode, 'SA');
});

test('canonical Canvas expression defaults null fields but does not imply required-ID validation', () => {
  const flow = parse(guide.match(/```yaml\n([\s\S]*?)```/)[1]);
  const mapping = flow.plan.steps.find(step => step.type === 'transform');
  for (const input of [{}, {name: null, country: null}]) {
    const output = json(new vm.Script(mapping.expression).runInNewContext({input, state: {}}, {timeout: 1000}));
    assert.deepEqual(output, {displayName: '', countryCode: ''});
  }
});
