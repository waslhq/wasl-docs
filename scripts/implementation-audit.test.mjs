import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp, mkdir, readFile, realpath, rm, symlink, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {checkCoverage, checkImplementation, checkPolicySnapshot, digest, fingerprint, reviewProfileNames} from './implementation-audit.mjs';

const provenance = {reviewedCommit: 'a'.repeat(40), reviewedAt: '2026-10-05T00:00:00Z', reason: 'Reviewed source and guide'};
function manifestFor(source, sha256 = digest('guide')) {
  return {version: 1, profiles: {flow: {...provenance, sources: [{path: 'src', ...source}]}},
    pages: {'build/flow': {profiles: ['flow'], sha256}}};
}
const navigation = {tabs: [{groups: [{pages: ['build/flow']}]}]};

test('every published page needs evidence and a current reviewed content digest', async () => {
  const manifest = manifestFor({sha256: 'a'.repeat(64), files: 1});
  assert.deepEqual(await checkCoverage({manifest, navigation, readPage: async () => 'guide'}), []);
  const drift = await checkCoverage({manifest, navigation, readPage: async () => 'changed guide'});
  assert.ok(drift.some(error => error.includes('content changed')));
  const absent = await checkCoverage({manifest, navigation: {pages: ['new-page']}, readPage: async () => 'guide'});
  assert.ok(absent.some(error => error.includes('missing implementation review')));
  manifest.pages['build/flow'].profiles = ['missing'];
  assert.ok((await checkCoverage({manifest, navigation, readPage: async () => 'guide'})).some(error => error.includes('unknown evidence')));
});

test('source edits, added files, and deleted files identify affected pages', async () => {
  const root = await mkdtemp(join(tmpdir(), 'wasl-docs-drift-'));
  try {
    await mkdir(join(root, 'src'));
    await writeFile(join(root, 'src', 'Flow.java'), 'original');
    const source = await fingerprint(root, 'src');
    const manifest = manifestFor(source);
    assert.deepEqual(await checkImplementation(manifest, root), []);
    await writeFile(join(root, 'src', 'Flow.java'), 'changed');
    assert.deepEqual((await checkImplementation(manifest, root))[0].pages, ['build/flow']);
    await writeFile(join(root, 'src', 'Flow.java'), 'original');
    await writeFile(join(root, 'src', 'New.java'), 'new implementation');
    assert.equal((await checkImplementation(manifest, root)).length, 1);
    await rm(join(root, 'src'), {recursive: true});
    assert.equal((await checkImplementation(manifest, root))[0].reason, 'source missing');
  } finally {await rm(root, {recursive: true, force: true});}
});

test('source fingerprints reject traversal and escaping symlinks', async () => {
  const root = await mkdtemp(join(tmpdir(), 'wasl-docs-safe-'));
  const outside = await mkdtemp(join(tmpdir(), 'wasl-docs-outside-'));
  try {
    await assert.rejects(fingerprint(root, '../outside'), /Unsafe/);
    await symlink(outside, join(root, 'src'));
    await assert.rejects(fingerprint(root, 'src'), /escapes checkout/);
  } finally {await rm(root, {recursive: true, force: true}); await rm(outside, {recursive: true, force: true});}
});

test('checked-in review covers the complete public navigation', async () => {
  const manifest = JSON.parse(await readFile(new URL('../meta/implementation-audit.json', import.meta.url)));
  const docs = JSON.parse(await readFile(new URL('../docs.json', import.meta.url)));
  assert.deepEqual(await checkCoverage({manifest, navigation: docs.navigation,
    readPage: route => readFile(new URL(`../${route}.mdx`, import.meta.url))}), []);
});

test('policy snapshot drift cannot be acknowledged as current implementation', async () => {
  const root = await mkdtemp(join(tmpdir(), 'wasl-docs-policy-'));
  try {
    await mkdir(join(root, 'policies/src/main/resources'), {recursive: true});
    await mkdir(join(root, 'meta'));
    await writeFile(join(root, 'policies/src/main/resources/policy-catalog.json'), '{"version":1}');
    await writeFile(join(root, 'meta/policy-catalog.snapshot.json'), '{"version":1}');
    await checkPolicySnapshot(root, root);
    await writeFile(join(root, 'meta/policy-catalog.snapshot.json'), '{"version":0}');
    await assert.rejects(checkPolicySnapshot(root, root), /differs from the current runtime catalog/);
  } finally {await rm(root, {recursive: true, force: true});}
});

test('multiple explicit review profiles stay bounded and reject unknown selections', () => {
  const profiles = {event: {}, worker: {}, unchanged: {}};
  assert.deepEqual(reviewProfileNames(['--profile', 'event', '--profile', 'worker', '--profile', 'event'], profiles),
    ['event', 'worker']);
  assert.throws(() => reviewProfileNames(['--profile', 'event', '--profile', 'missing'], profiles), /Select existing/);
  assert.throws(() => reviewProfileNames(['--profile', 'toString'], profiles), /Select existing/);
  assert.throws(() => reviewProfileNames([], profiles), /Select existing/);
  assert.throws(() => reviewProfileNames(['--all', '--profile', 'event'], profiles), /Choose --all or explicit/);
  assert.deepEqual(reviewProfileNames(['--all'], profiles), ['event', 'worker', 'unchanged']);
});

test('CLI records a multi-profile content edit atomically without refreshing other profiles', async () => {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'wasl-docs-review-')));
  try {
    await mkdir(join(root, 'scripts'));
    await mkdir(join(root, 'meta'));
    await mkdir(join(root, 'policies/src/main/resources'), {recursive: true});
    await mkdir(join(root, 'src'));
    const script = join(root, 'scripts/implementation-audit.mjs');
    await writeFile(script, await readFile(new URL('./implementation-audit.mjs', import.meta.url)));
    await writeFile(join(root, 'meta/policy-catalog.snapshot.json'), '{}');
    await writeFile(join(root, 'policies/src/main/resources/policy-catalog.json'), '{}');
    await writeFile(join(root, 'src/Source.java'), 'reviewed source');
    execFileSync('git', ['init', '-q', root]);
    execFileSync('git', ['-C', root, '-c', 'user.name=Documentation test', '-c', 'user.email=test@example.invalid',
      '-c', 'commit.gpgSign=false', 'commit', '-q', '--allow-empty', '-m', 'Fixture']);
    const source = {path: 'src', ...await fingerprint(root, 'src')};
    const profiles = Object.fromEntries(['event', 'worker', 'unchanged'].map(name => [name,
      {...provenance, sources: [{...source}]}]));
    const pages = {};
    for (const name of Object.keys(profiles)) {
      pages[name] = {profiles: [name], sha256: digest('old guide')};
      await writeFile(join(root, `${name}.mdx`), name === 'unchanged' ? 'old guide' : 'reviewed guide');
    }
    const manifest = {version: 1, profiles, pages};
    const path = join(root, 'meta/implementation-audit.json');
    await writeFile(path, JSON.stringify(manifest));
    await writeFile(join(root, 'docs.json'), JSON.stringify({navigation: {pages: Object.keys(pages)}}));
    const invoke = names => execFileSync(process.execPath, [script, '--record-review', '--wasl-root', root,
      '--reason', 'Reviewed both changed guides', ...names.flatMap(name => ['--profile', name])], {stdio: 'pipe'});
    const original = await readFile(path, 'utf8');
    assert.throws(() => invoke(['event']));
    assert.equal(await readFile(path, 'utf8'), original, 'incomplete review must not write a partial manifest');
    invoke(['event', 'worker']);
    const recorded = JSON.parse(await readFile(path, 'utf8'));
    assert.equal(recorded.pages.event.sha256, digest('reviewed guide'));
    assert.equal(recorded.pages.worker.sha256, digest('reviewed guide'));
    assert.deepEqual(recorded.profiles.unchanged, manifest.profiles.unchanged);
    assert.deepEqual(recorded.pages.unchanged, manifest.pages.unchanged);
  } finally {await rm(root, {recursive: true, force: true});}
});
