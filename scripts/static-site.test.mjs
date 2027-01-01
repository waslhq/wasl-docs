import test from 'node:test';
import assert from 'node:assert/strict';
import { collectRoutes, normalizeBase, withBase, renderContent, frontmatter, renderPage } from './static/site.mjs';

test('hosting prefixes preserve anchors and external URLs and reject traversal', () => {
  assert.equal(normalizeBase('/docs/'), '/docs');
  assert.equal(normalizeBase('/'), '');
  for (const value of ['docs', '/../docs', '/docs//bad', 'https://example.com']) {
    assert.throws(() => normalizeBase(value));
  }
  assert.equal(withBase('/build/deployments#edit', '/docs'), '/docs/build/deployments#edit');
  assert.equal(withBase('#edit', '/docs'), '#edit');
  assert.equal(withBase('https://example.com', '/docs'), 'https://example.com');
  assert.equal(withBase('//example.com', '/docs'), '//example.com');
});

test('only navigation-approved routes are rendered, and ambiguous routes fail', () => {
  const config = { navigation: { tabs: [{ tab: 'Docs', groups: [
    { group: 'Build', pages: ['build/overview', { group: 'Flows', pages: ['build/flow-js'] }] }
  ] }] } };
  assert.deepEqual(collectRoutes(config), [
    { route: 'build/overview', tab: 'Docs', groups: ['Build'] },
    { route: 'build/flow-js', tab: 'Docs', groups: ['Build', 'Flows'] }
  ]);
  config.navigation.tabs[0].groups[0].pages.push('build/overview');
  assert.throws(() => collectRoutes(config), /Duplicate route/);
  config.navigation.tabs[0].groups[0].pages = ['../internal'];
  assert.throws(() => collectRoutes(config), /Invalid documentation route/);
});

test('MDX preserves API examples, fields, tables, components and stable anchors under a prefix', async () => {
  const source = `---
title: "API <example>"
description: "A complete example"
---
## Repeated heading
## Repeated heading
[Deploy](/build/deployments#edit)
<CardGroup cols={2}><Card title="Start" href="/quickstart">Start here.</Card></CardGroup>
<Warning>Keep credentials private.</Warning>
<Steps><Step title="First">Run the request.</Step></Steps>
<AccordionGroup><Accordion title="Edge cases">Extra details here.</Accordion></AccordionGroup>
<Tabs><Tab title="Studio">Use the UI.</Tab><Tab title="API">Call POST /api.</Tab></Tabs>
<ParamField header="x-api-key" type="string" required>Use the full key.</ParamField>
<ResponseField name="status" type="number">HTTP status.</ResponseField>
<RequestExample>

\`\`\`bash
curl /test
\`\`\`

</RequestExample>
<ResponseExample>

\`\`\`json
{"status":200}
\`\`\`

</ResponseExample>

| Code | Meaning |
| --- | --- |
| 200 | OK |

\`\`\`mermaid
flowchart TD
  A --> B
\`\`\`
`;
  const { html, headings } = await renderContent(source, '/docs');
  assert.deepEqual(headings.map(h => h.id), ['repeated-heading', 'repeated-heading-1']);
  for (const fragment of ['href="/docs/build/deployments#edit"', 'href="/docs/quickstart"',
    'Keep credentials private.', 'Run the request.', 'Edge cases', 'Extra details here.',
    'role="tablist"', 'data-tab-title="Studio"', 'Use the UI.', 'Call POST /api.',
    'x-api-key', 'required', 'HTTP status.',
    'curl', 'Request example', 'Response example', '<table>', 'language-mermaid', 'A --&gt; B']) {
    assert.ok(html.includes(fragment), `Missing rendered content: ${fragment}`);
  }
  assert.equal(frontmatter(source).title, 'API <example>');
  await assert.rejects(renderContent('<Unsupported>Do not silently lose content</Unsupported>'), /Unsupported/);
});

test('page shell escapes metadata, uses prefixed assets and keeps chrome outside search content', () => {
  const config = { name: 'WASL', favicon: '/logo/favicon.svg', logo: {
    light: '/logo/light.svg', dark: '/logo/dark.svg'
  }, navigation: { tabs: [{ tab: 'Docs', groups: [{ group: 'Build', pages: ['build/api'] }] }] } };
  const page = { route: 'build/api', tab: 'Docs', groups: ['Build'], title: 'API <script>',
    description: '"safe"', html: '<p>Content</p>', headings: [] };
  const html = renderPage(config, page, [page], '/docs', 'https://docs.example.com');
  assert.ok(html.includes('API &lt;script&gt;'));
  assert.ok(html.includes('href="https://docs.example.com/docs/build/api/"'));
  assert.ok(html.includes('property="og:image" content="https://docs.example.com/docs/logo/og-card.png"'));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  assert.ok(html.includes('src="/docs/pagefind/pagefind-component-ui.js"'));
  const indexed = html.match(/<article data-pagefind-body>([\s\S]*?)<\/article>/)[1];
  assert.ok(indexed.includes('Content'));
  assert.ok(!indexed.includes('Search documentation'));
  assert.ok(html.includes('aria-current="page"'));
});

test('task navigation stays within the current journey and exposes accessible lookup controls',()=>{
  const config={name:'WASL',favicon:'/logo/favicon.svg',logo:{light:'/logo/light.svg',dark:'/logo/dark.svg'},navigation:{tabs:[{tab:'Docs',groups:[{group:'Build',pages:['build/one','build/two']},{group:'Deploy',pages:['deploy/one']}]}]}};
  const pages=[{route:'build/one',tab:'Docs',groups:['Build'],title:'First'},
    {route:'build/two',tab:'Docs',groups:['Build'],title:'Second',description:'Guide',html:'<p>Contract</p>',headings:[{id:'verify',title:'Verify',level:'h2'}]},
    {route:'deploy/one',tab:'Docs',groups:['Deploy'],title:'Deployment'}];
  const html=renderPage(config,pages[1],pages,'/docs','');
  assert.match(html,/aria-label="Breadcrumb"/);
  assert.match(html,/Current development documentation/);
  assert.match(html,/href="\/docs\/reference\/versioning\/"/);
  assert.match(html,/data-pagefind-filter="Section">Build/);
  assert.match(html,/data-pagefind-filter="Surface">Guides/);
  assert.match(html,/aria-haspopup="dialog"/);
  assert.match(html,/class="mobile-toc"/);
  const adjacent=html.match(/<nav class="page-links"[\s\S]*?<\/nav>/)[0];
  assert.ok(adjacent.includes('/docs/build/one/'));
  assert.ok(!adjacent.includes('/deploy/one/'),'Next must not jump into another journey');
});
