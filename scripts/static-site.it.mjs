import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { once } from 'node:events';
import { join } from 'node:path';
import { createPreviewServer } from './static/serve.mjs';
import { collectRoutes } from './static/site.mjs';

test('built site serves every page, anchor and local asset, with no maintainer files or fake success pages', async t => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const out = join(root, 'dist');
  const { basePath, pages: count } = JSON.parse(await readFile(join(out, 'build-info.json'), 'utf8'));
  const config = JSON.parse(await readFile(join(root, 'docs.json'), 'utf8'));
  const pages = collectRoutes(config);
  assert.equal(count, pages.length);
  const server = createPreviewServer(out, basePath);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const files = new Map();
  const urls = new Set([`${basePath}/`, `${basePath}/pagefind/pagefind.js`,
    `${basePath}/assets/mermaid/mermaid.esm.min.mjs`]);
  for (const page of pages) {
    const html = await readFile(join(out, page.route, 'index.html'), 'utf8');
    files.set(`${basePath}/${page.route}`, html);
    urls.add(`${basePath}/${page.route}/`);
    for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (url.startsWith('/') && !url.startsWith('//')) urls.add(url.replaceAll('&amp;', '&'));
      else if (url.startsWith('#')) urls.add(`${basePath}/${page.route}/${url}`);
    }
  }
  for (const url of urls) {
    if (basePath) assert.ok(url.startsWith(`${basePath}/`), `Unprefixed URL: ${url}`);
    const parsed = new URL(url, origin);
    if (parsed.hash) {
      const html = files.get(parsed.pathname.replace(/\/$/, ''));
      assert.ok(html?.includes(`id="${decodeURIComponent(parsed.hash.slice(1))}"`), `Missing anchor: ${url}`);
    }
    const response = await fetch(parsed);
    assert.equal(response.status, 200, `Broken published URL: ${url}`);
    if (parsed.pathname.endsWith('.js') || parsed.pathname.endsWith('.mjs')) {
      assert.match(response.headers.get('content-type'), /javascript/);
    }
    if (parsed.pathname.endsWith('.jpg')) {
      assert.match(response.headers.get('content-type'), /image\/jpeg/);
      const bytes = new Uint8Array(await response.arrayBuffer());
      assert.equal(bytes[0], 0xff, `Invalid JPEG at ${url}`);
      assert.equal(bytes[1], 0xd8, `Invalid JPEG at ${url}`);
    }
  }
  for (const path of ['/does-not-exist', '/meta/source-review.md', '/meta/screenshots.json', '/README.md', '/package.json', '/scripts/static/build.mjs']) {
    const response = await fetch(`${origin}${basePath}${path}`);
    assert.equal(response.status, 404, `Source file published: ${path}`);
    assert.match(await response.text(), /Page not found/);
  }
  const response = await fetch(`${origin}${basePath}/introduction`, { method: 'POST' });
  assert.equal(response.status, 405);
  if (basePath) assert.equal((await fetch(`${origin}/introduction`)).status, 404);
  assert.ok((await readFile(join(out, 'pagefind/pagefind-entry.json'), 'utf8')).includes('en'));
});
