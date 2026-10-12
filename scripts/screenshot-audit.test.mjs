import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, rm, readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkScreenshots} from './screenshot-audit.mjs';
import {digest, fingerprint, navigationRoutes} from './implementation-audit.mjs';
import {renderContent} from './static/site.mjs';

test('every checked-in capture has reviewed bytes and accessible public usage', async () => {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const manifest = JSON.parse(await readFile(join(root, 'meta/screenshots.json'), 'utf8'));
  const config = JSON.parse(await readFile(join(root, 'docs.json'), 'utf8'));
  assert.deepEqual(await checkScreenshots({root, manifest, routes: navigationRoutes(config.navigation)}), []);
});

test('capture audit detects changed bytes, missing usage and changed UI sources', async t => {
  const root = await mkdtemp(join(tmpdir(), 'wasl-shots-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  await mkdir(join(root, 'images/studio'), {recursive: true});
  const source = 'studio-control/src/main/resources/webapp/src/views/Example.vue';
  await mkdir(join(root, 'studio-control/src/main/resources/webapp/src/views'), {recursive: true});
  await writeFile(join(root, source), '<template>Before</template>');
  const bytes = Buffer.from([0xff, 0xd8, 0xff, 0xd9]); // Signature fixture, not a published image.
  await writeFile(join(root, 'images/studio/example.jpg'), bytes);
  const figure = '<figure><a href="/images/studio/example.jpg"><img src="/images/studio/example.jpg" alt="Example workspace" /></a><figcaption>Choose a fleet.</figcaption></figure>';
  await writeFile(join(root, 'example.mdx'), figure);
  const capture = {path: 'images/studio/example.jpg', sha256: digest(bytes), pages: ['example'],
    capturedAt: '2026-10-06', capturedCommit: 'a'.repeat(40), publicReview: 'Synthetic example.',
    sources: [{path: source, ...await fingerprint(root, source)}]};
  const args = {root, manifest: {version: 1, captures: [capture]}, routes: new Set(['example']), waslRoot: root};
  assert.deepEqual(await checkScreenshots(args), []);
  await writeFile(join(root, source), '<template>After</template>');
  assert.match((await checkScreenshots(args)).join('\n'), /UI source changed; review and recapture/);
  await writeFile(join(root, 'example.mdx'), figure.replace('alt="Example workspace"', '').replace('<figcaption>Choose a fleet.</figcaption>', ''));
  assert.match((await checkScreenshots(args)).join('\n'), /accessible image, caption and full-size link/);
  await writeFile(join(root, 'images/studio/example.jpg'), 'not a jpeg');
  assert.match((await checkScreenshots(args)).join('\n'), /expected JPEG/);
  assert.match((await checkScreenshots(args)).join('\n'), /image changed since visual review/);
});

test('native screenshot figures preserve full-size links and image URLs under a hosting prefix', async () => {
  const {html} = await renderContent('<figure><a href="/images/studio/example.jpg"><img src="/images/studio/example.jpg" alt="Example" /></a><figcaption>Choose a fleet.</figcaption></figure>', '/wasl-docs');
  assert.match(html, /href="\/wasl-docs\/images\/studio\/example.jpg"/);
  assert.match(html, /src="\/wasl-docs\/images\/studio\/example.jpg"/);
  assert.match(html, /loading="lazy"/);
  assert.match(html, /<figcaption>Choose a fleet.<\/figcaption>/);
});
