import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {parse} from 'yaml';
import {definitions,exampleFiles,projectFiles,zip} from './generate-examples.mjs';
import {generatePolicyPages} from './generate-policy-reference.mjs';
import {searchTerm} from './static/search-utils.js';
const normal = value => JSON.parse(JSON.stringify(value));

test('all downloadable bundle archives match current guide source and resolve their references',async()=>{
  for(const d of definitions) {
    const files=await exampleFiles(d), archive=await readFile(new URL(`../examples/downloads/${d.id}-bundle.zip`,import.meta.url));
    assert.deepEqual(archive,zip(files),`Stale downloadable bundle: ${d.id}`);
    const project = await projectFiles(d,files);
    assert.deepEqual(await readFile(new URL(`../examples/downloads/${d.id}-project.zip`,import.meta.url)),zip(project),`Stale downloadable project: ${d.id}`);
    assert.deepEqual(JSON.parse(project.get('fixtures.json')),d.cases);
    const api=parse(files.get(`apis/${d.id}.yaml`)), flow=parse(files.get(`flows/${d.id}.flow.yaml`));
    assert.ok(files.has(`flows/${api.flowRef}`));assert.equal(api.path,d.path);assert.equal(api.method,d.method);
    assert.ok(files.has('bundle.yaml'));assert.ok(![...files.keys()].some(name=>/^(apis|flows)\/.*\.json$/.test(name)));
    assert.match(flow.version,/^3\./);assert.equal(Boolean(flow.plan),d.id==='canvas-customer');
    if(flow.scriptRef) assert.ok(files.has(`resources/${flow.scriptRef}`));
    assert.ok(!api.public && !api.allowAnonymous,'Examples must not opt out of gateway authorization');
  }
});

test('downloaded scripts execute normal, invalid, empty, and dependency-outage fixtures',async()=>{
  for(const d of definitions) {
    const files=await exampleFiles(d), flow=parse(files.get(`flows/${d.id}.flow.yaml`));
    for(const fixture of d.cases) {
      const response={status:200,headers:{},json(value){this.body=normal(value);},setHeader(name,value){this.headers[name]=value;}};
      const body=fixture.body??{}, queryParams=fixture.query??{};
      const adapters={queryJson(alias,opts){
        if(fixture.failure) throw Error(fixture.failure);
        assert.equal(alias,d.plugin); assert.equal(opts.connection,'ordersDb'); assert.ok(opts.sql.includes('?'));return fixture.rows??[];
      },invoke(alias,opts){
        if(fixture.failure) throw Error(fixture.failure);
        assert.equal(alias,d.plugin);
        if(d.id==='kafka-event'){assert.equal(opts.operation,'produce');assert.equal(opts.connection,'ordersProducer');assert.equal(opts.key,'101');}
        if(d.id==='redis-store'){assert.equal(opts.operation,'set');assert.equal(opts.connection,'ordersCache');assert.equal(opts.key,'order:101');}
        return {attributes:fixture.attributes??{}};
      }};
      const run=()=>{
        if(flow.plan) {
          const state={};
          for(const step of flow.plan.steps) {
            if(step.type==='transform') state[step.output]=new vm.Script(step.expression).runInNewContext({input:body,state},{timeout:1000});
            if(step.type==='response') {response.status=step.status;response.json(new vm.Script(step.expression).runInNewContext({input:body,state},{timeout:1000}));}
          }
        } else new vm.Script(`(function () {\n${files.get(`resources/${flow.scriptRef}`)}\n})()`).runInNewContext({
          request:{body,queryParams},input:body,response,adapters,flow:{correlationId:'docs-example'}
        },{timeout:1000});
      };
      if(fixture.throws) assert.throws(run,new RegExp(fixture.throws),`${d.id}/${fixture.name}`);
      else {run();assert.equal(response.status,fixture.status,`${d.id}/${fixture.name}`);if(fixture.expected)assert.deepEqual(response.body,fixture.expected);}
    }
  }
});

test('dedicated policy pages retain every field, example, and reviewed behavior boundary',async()=>{
  const root=new URL('../',import.meta.url), catalog=JSON.parse(await readFile(new URL('meta/policy-catalog.snapshot.json',root),'utf8'));
  const generated=generatePolicyPages(catalog,await readFile(new URL('policies/catalog.mdx',root),'utf8'));
  assert.equal(generated.size,48);
  assert.equal(generated.has('policies/reference/config-kvm'),false);
  for(const [route,content] of generated) {
    assert.equal(await readFile(new URL(`${route}.mdx`,root),'utf8'),content);
    assert.ok(content.includes('## Behavior and failures'));
    assert.ok(content.includes('## Test the attached policy'));
    assert.ok(content.includes('## Troubleshoot'));
    const type=Object.keys(catalog.policyTypes).find(type=>route.endsWith(type.replaceAll('.','-')));
    for(const field of catalog.policyTypes[type].fields)assert.ok(content.includes(`| \`${field.name}\` |`));
  }
});

test('search aliases preserve technical identifiers and canonical terms',()=>{
  assert.equal(searchTerm('visual mapping'),'field mapping');
  assert.equal(searchTerm('environment management'),'fleets');
  assert.equal(searchTerm('flowjs adapters'),'Flow JS adapters');
  assert.equal(searchTerm('auth.apikey x-correlation-id'),'auth.apikey x-correlation-id');
});
