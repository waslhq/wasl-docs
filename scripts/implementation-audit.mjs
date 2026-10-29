import {createHash} from 'node:crypto';
import {readFile, readdir, realpath, stat, writeFile} from 'node:fs/promises';
import {dirname, isAbsolute, join, relative, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {isDeepStrictEqual} from 'node:util';

export const digest = value => createHash('sha256').update(value).digest('hex');
const ignored = new Set(['.git', 'node_modules', 'target', 'dist', '.DS_Store']);
const safePath = value => typeof value === 'string' && value.length > 0 && !isAbsolute(value)
  && !value.split(/[\\/]/).some(part => !part || part === '.' || part === '..')
  && !value.includes('\\');

export function navigationRoutes(navigation) {
  const routes = new Set();
  function walk(nodes) {
    for (const node of nodes ?? []) {
      if (typeof node === 'string') routes.add(node);
      else if (node && typeof node === 'object') {walk(node.tabs); walk(node.groups); walk(node.pages);}
    }
  }
  walk([navigation]);
  return routes;
}

// Directory fingerprints include names and content, so additions/deletions trigger review too.
// No symlink may escape the explicitly supplied source checkout.
export async function fingerprint(root, source) {
  if (!safePath(source)) throw new Error(`Unsafe source path: ${source}`);
  const canonicalRoot = await realpath(root);
  const entries = [];
  async function visit(path) {
    const canonical = await realpath(path);
    const rel = relative(canonicalRoot, canonical);
    if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) throw new Error(`Source escapes checkout: ${source}`);
    const info = await stat(path);
    if (info.isDirectory()) {
      for (const entry of (await readdir(path, {withFileTypes: true})).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
        if (!ignored.has(entry.name) && !entry.name.startsWith('.')) {
          // Symlinked directories are rejected to avoid cycles and ambiguous source inventories.
          if (entry.isSymbolicLink()) throw new Error(`Source symlink requires an explicit file review: ${entry.name}`);
          await visit(join(path, entry.name));
        }
      }
    } else if (info.isFile()) {
      entries.push([relative(canonicalRoot, canonical).split(sep).join('/'), digest(await readFile(path))]);
    } else throw new Error(`Unsupported source type: ${source}`);
  }
  await visit(resolve(root, source));
  if (!entries.length) throw new Error(`Source contains no files: ${source}`);
  return {sha256: digest(JSON.stringify(entries)), files: entries.length};
}

export async function checkCoverage({manifest, navigation, readPage}) {
  const errors = [];
  if (manifest.version !== 1) return ['Unsupported implementation audit manifest version'];
  const routes = navigationRoutes(navigation);
  for (const route of routes) {
    const page = manifest.pages?.[route];
    if (!page) {errors.push(`${route}: missing implementation review record`); continue;}
    if (!safePath(route)) {errors.push(`${route}: unsafe page route`); continue;}
    if (!Array.isArray(page.profiles) || !page.profiles.length) errors.push(`${route}: no implementation evidence`);
    for (const profile of page.profiles ?? []) {
      if (!manifest.profiles?.[profile]) errors.push(`${route}: unknown evidence profile ${profile}`);
    }
    if (!/^[a-f0-9]{64}$/.test(page.sha256 ?? '')) errors.push(`${route}: invalid reviewed page digest`);
    try {
      if (digest(await readPage(route)) !== page.sha256) errors.push(`${route}: content changed since implementation review`);
    } catch {errors.push(`${route}: cannot read reviewed page`);}
  }
  for (const route of Object.keys(manifest.pages ?? {})) {
    if (!routes.has(route)) errors.push(`${route}: review record is not in navigation`);
  }
  for (const [name, profile] of Object.entries(manifest.profiles ?? {})) {
    if (!Array.isArray(profile.sources) || !profile.sources.length) errors.push(`${name}: missing source evidence`);
    if (!/^[a-f0-9]{40,64}$/.test(profile.reviewedCommit ?? '') || !profile.reason?.trim()
        || !/^\d{4}-\d{2}-\d{2}T/.test(profile.reviewedAt ?? '')) errors.push(`${name}: missing review provenance`);
    for (const source of profile.sources ?? []) {
      if (!safePath(source.path) || !/^[a-f0-9]{64}$/.test(source.sha256 ?? '') || !(source.files > 0)) {
        errors.push(`${name}: invalid source fingerprint`);
      }
    }
  }
  return errors;
}

export async function checkImplementation(manifest, waslRoot) {
  const changes = [];
  for (const [name, profile] of Object.entries(manifest.profiles)) {
    for (const source of profile.sources) {
      try {
        const actual = await fingerprint(waslRoot, source.path);
        if (actual.sha256 !== source.sha256) changes.push({profile: name, source: source.path, reason: 'implementation changed'});
      } catch (error) {changes.push({profile: name, source: source.path, reason: error.code === 'ENOENT' ? 'source missing' : error.message});}
    }
  }
  return changes.map(change => ({...change, pages: Object.entries(manifest.pages)
    .filter(([, page]) => page.profiles.includes(change.profile)).map(([route]) => route)}));
}

export async function checkPolicySnapshot(waslRoot, docsRoot) {
  const catalog = JSON.parse(await readFile(join(waslRoot, 'policies/src/main/resources/policy-catalog.json'), 'utf8'));
  const snapshot = JSON.parse(await readFile(join(docsRoot, 'meta/policy-catalog.snapshot.json'), 'utf8'));
  if (!isDeepStrictEqual(catalog, snapshot)) throw new Error('Policy snapshot differs from the current runtime catalog. Review/update the snapshot and regenerate the reference before recording alignment.');
}

// A guide change can span several profiles; prepare their review in one atomic write.
export function reviewProfileNames(args, profiles) {
  const selected = args.flatMap((arg, index) => arg === '--profile' ? [args[index + 1]] : []);
  if (args.includes('--all') && selected.length) throw new Error('Choose --all or explicit --profile values, not both');
  const names = args.includes('--all') ? Object.keys(profiles) : [...new Set(selected)];
  if (!names.length || names.some(name => !Object.hasOwn(profiles, name))) {
    throw new Error('Select existing --profile values or --all');
  }
  return names;
}

async function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const manifestPath = join(root, 'meta/implementation-audit.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const docs = JSON.parse(await readFile(join(root, 'docs.json'), 'utf8'));
  const args = process.argv.slice(2);
  const option = name => {const index = args.indexOf(name); return index < 0 ? undefined : args[index + 1];};
  const allowed = new Set(['--coverage-only', '--wasl-root', '--record-review', '--profile', '--all', '--reason']);
  for (let i = 0; i < args.length; i++) {
    if (!allowed.has(args[i])) throw new Error(`Unknown argument: ${args[i]}`);
    if (['--wasl-root', '--profile', '--reason'].includes(args[i])) {
      if (!args[i + 1] || args[i + 1].startsWith('--')) throw new Error(`Value required for ${args[i]}`);
      i++;
    }
  }
  const readPage = route => readFile(join(root, `${route}.mdx`));
  if (args.includes('--record-review')) {
    const waslRoot = option('--wasl-root') ?? process.env.WASL_SOURCE_ROOT;
    if (!waslRoot || !option('--reason')?.trim()) throw new Error('Recording review requires --wasl-root and --reason');
    const names = reviewProfileNames(args, manifest.profiles);
    await checkPolicySnapshot(waslRoot, root);
    const commit = execFileSync('git', ['-C', waslRoot, 'rev-parse', 'HEAD'], {encoding: 'utf8'}).trim();
    // Prepare the entire change before writing: a missing source cannot leave a partial acknowledgement.
    for (const name of names) {
      const profile = manifest.profiles[name];
      for (const source of profile.sources) Object.assign(source, await fingerprint(waslRoot, source.path));
      Object.assign(profile, {reviewedCommit: commit, reviewedAt: new Date().toISOString(), reason: option('--reason')});
    }
    for (const [route, page] of Object.entries(manifest.pages)) {
      if (page.profiles.some(profile => names.includes(profile))) page.sha256 = digest(await readPage(route));
    }
    const errors = await checkCoverage({manifest, navigation: docs.navigation, readPage});
    if (errors.length) throw new Error(errors.join('\n'));
    await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`Recorded explicit implementation review for ${names.join(', ')}. Review source and guides before acknowledging.`);
    return;
  }
  const errors = await checkCoverage({manifest, navigation: docs.navigation, readPage});
  if (errors.length) throw new Error(errors.join('\n'));
  if (args.includes('--coverage-only')) {
    console.log(`Review coverage passed for ${Object.keys(manifest.pages).length} pages. Source drift was not checked.`);
    return;
  }
  const waslRoot = option('--wasl-root') ?? process.env.WASL_SOURCE_ROOT;
  if (!waslRoot) throw new Error('Supply --wasl-root /path/to/wasl or WASL_SOURCE_ROOT to verify the implementation');
  await checkPolicySnapshot(waslRoot, root);
  const changes = await checkImplementation(manifest, waslRoot);
  if (changes.length) throw new Error(changes.map(change => `${change.source}: ${change.reason}\nReview pages: ${change.pages.join(', ')}`).join('\n\n'));
  console.log(`Implementation fingerprints match ${Object.keys(manifest.pages).length} reviewed pages. This detects watched source drift; it does not replace semantic review or live qualification.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {console.error(error.message); process.exitCode = 1;});
}
