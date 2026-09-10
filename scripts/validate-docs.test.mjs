import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectMdx, checkLink } from './docs-checks.mjs';

test('extracts Markdown, card, image and reference links without reading code examples', () => {
  const doc = inspectMdx('## Hello `world`\n\n[One](/one#hello-world)\n\n<Card href="/two" />\n\n![Logo](/logo/mark.svg)\n\n[Three][ref]\n\n[ref]: /three\n\n```md\n[Not a link](/missing)\n```');
  assert.deepEqual(doc.links, ['/one#hello-world', '/two', '/logo/mark.svg', '/three']);
  assert.ok(doc.anchors.has('hello-world'));
});
test('duplicate heading anchors and explicit IDs are preserved', () => {
  const doc = inspectMdx('## Same\n\n## Same\n\n<div id="custom" />');
  assert.deepEqual([...doc.anchors], ['same', 'same-1', 'custom']);
});
test('checks route, asset, anchor and authoring conventions independently', () => {
  const pages = new Map([['one', inspectMdx('## Start here')]]);
  assert.equal(checkLink('/one#start-here', 'one', pages), null);
  assert.equal(checkLink('#start-here', 'one', pages), null);
  assert.equal(checkLink('/logo.svg', 'one', pages, new Set(['logo.svg'])), null);
  assert.equal(checkLink('https://example.com/missing', 'one', pages), null);
  assert.match(checkLink('/one#absent', 'one', pages), /Missing anchor/);
  assert.match(checkLink('/absent', 'one', pages), /Missing internal target/);
  assert.match(checkLink('../one', 'one', pages), /root-absolute/);
  assert.match(checkLink('/one.mdx', 'one', pages), /extensionless/);
  assert.match(checkLink('/%xx', 'one', pages), /encoding/);
});
test('rejects malformed MDX and JSON examples', () => {
  assert.throws(() => inspectMdx('<Card>'), /closing tag/);
  assert.equal(inspectMdx('```json\n{"ok": true}\n```').jsonErrors.length, 0);
  assert.equal(inspectMdx('```json\n{"ok": }\n```').jsonErrors.length, 1);
});
