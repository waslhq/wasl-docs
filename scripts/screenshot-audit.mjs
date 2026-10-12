import {readFile, readdir} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {digest, fingerprint, navigationRoutes} from './implementation-audit.mjs';

// Provenance lives in meta/ and never ships with the public site.
export async function checkScreenshots({root, manifest, routes, waslRoot}) {
  const errors = [];
  if (manifest.version !== 1 || !Array.isArray(manifest.captures)) return ['Invalid screenshot manifest'];
  const paths = new Set();
  for (const capture of manifest.captures) {
    const {path} = capture;
    if (!/^images\/studio\/[a-z0-9-]+\.jpg$/.test(path ?? '') || paths.has(path)) {
      errors.push(`Invalid or duplicate screenshot path: ${path}`);
      continue;
    }
    paths.add(path);
    if (!/^[a-f0-9]{40}$/.test(capture.capturedCommit ?? '')
        || !/^\d{4}-\d{2}-\d{2}$/.test(capture.capturedAt ?? '') || !capture.publicReview?.trim()) {
      errors.push(`${path}: missing capture and public-content review provenance`);
    }
    try {
      const bytes = await readFile(join(root, path));
      if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) errors.push(`${path}: expected JPEG`);
      if (digest(bytes) !== capture.sha256) errors.push(`${path}: image changed since visual review`);
    } catch { errors.push(`${path}: missing image`); }
    if (!capture.pages?.length) errors.push(`${path}: no documented use`);
    for (const page of capture.pages ?? []) {
      if (!routes.has(page)) { errors.push(`${path}: unknown public page ${page}`); continue; }
      const content = await readFile(join(root, `${page}.mdx`), 'utf8');
      const figure = [...content.matchAll(/<figure>\s*([\s\S]*?)<\/figure>/g)]
        .find(([, body]) => body.includes(`src="/${path}"`))?.[1];
      if (!figure || !figure.includes(`href="/${path}"`)
          || !/alt="[^"\n]+"/.test(figure) || !/<figcaption>[^<]+<\/figcaption>/.test(figure)) {
        errors.push(`${page}: ${path} needs an accessible image, caption and full-size link`);
      }
    }
    if (!capture.sources?.length) errors.push(`${path}: missing UI source evidence`);
    for (const source of capture.sources ?? []) {
      if (!/^studio-control\/src\/main\/resources\/webapp\/src\/[\w./-]+$/.test(source.path ?? '')
          || source.path.split('/').includes('..') || !/^[a-f0-9]{64}$/.test(source.sha256 ?? '')) {
        errors.push(`${path}: invalid UI source fingerprint`);
      } else if (waslRoot) {
        try {
          if ((await fingerprint(waslRoot, source.path)).sha256 !== source.sha256) {
            errors.push(`${path}: UI source changed; review and recapture (${source.path})`);
          }
        } catch { errors.push(`${path}: UI source missing (${source.path})`); }
      }
    }
  }
  for (const name of await readdir(join(root, 'images/studio'))) {
    if (!paths.has(`images/studio/${name}`)) errors.push(`Unreviewed screenshot: ${name}`);
  }
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--wasl-root')) throw new Error('Use --wasl-root /path/to/wasl');
  const waslRoot = args[1];
  const manifest = JSON.parse(await readFile(join(root, 'meta/screenshots.json'), 'utf8'));
  const config = JSON.parse(await readFile(join(root, 'docs.json'), 'utf8'));
  const errors = await checkScreenshots({root, manifest, routes: navigationRoutes(config.navigation), waslRoot});
  if (errors.length) throw new Error(errors.join('\n'));
  console.log(`Reviewed screenshots: ${manifest.captures.length}. ${waslRoot ? 'UI source fingerprints match.' : 'Supply --wasl-root to check UI source drift.'}`);
}
