import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { collectRoutes, frontmatter, normalizeBase, renderContent, renderPage, escape } from './site.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const out = join(root, 'dist');
const base = normalizeBase(process.env.DOCS_BASE_PATH);
let siteUrl = '';
if (process.env.DOCS_SITE_URL) {
  const parsed = new URL(process.env.DOCS_SITE_URL);
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new Error('DOCS_SITE_URL must be an HTTP(S) origin; put a path prefix in DOCS_BASE_PATH');
  }
  siteUrl = parsed.origin;
}
const config = JSON.parse(await readFile(join(root, 'docs.json'), 'utf8'));
const pages = [];
for (const page of collectRoutes(config)) {
  const source = await readFile(join(root, `${page.route}.mdx`), 'utf8');
  try { pages.push({ ...page, ...frontmatter(source), ...await renderContent(source, base) }); }
  catch (error) { throw new Error(`Cannot render ${page.route}: ${error.message}`, { cause: error }); }
}
// Render first, then replace the output. Only navigation-approved public pages and assets are published.
await rm(out, { recursive: true, force: true });
await mkdir(join(out, 'assets'), { recursive: true });
for (const page of pages) {
  const dir = join(out, page.route);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), renderPage(config, page, pages, base, siteUrl));
}
await cp(join(root, 'logo'), join(out, 'logo'), { recursive: true });
await cp(join(root, 'examples'), join(out, 'examples'), { recursive: true });
await cp(join(root, 'images'), join(out, 'images'), { recursive: true });
for (const asset of ['site.css', 'site.js', 'theme.js', 'search-utils.js']) {
  await cp(join(root, 'scripts/static', asset), join(out, 'assets', asset));
}
// Self-hosted variable fonts (Latin subsets): no third-party font request from the published site.
await mkdir(join(out, 'assets/fonts'), { recursive: true });
for (const [pkg, file] of [['roboto', 'roboto-latin-wght-normal.woff2'], ['roboto', 'roboto-latin-ext-wght-normal.woff2'],
  ['google-sans', 'google-sans-latin-wght-normal.woff2'], ['roboto-mono', 'roboto-mono-latin-wght-normal.woff2']]) {
  await cp(join(root, `node_modules/@fontsource-variable/${pkg}/files`, file), join(out, 'assets/fonts', file));
}
await mkdir(join(out, 'assets/mermaid/chunks'), { recursive: true });
await cp(join(root, 'node_modules/mermaid/dist/mermaid.esm.min.mjs'),
  join(out, 'assets/mermaid/mermaid.esm.min.mjs'));
await cp(join(root, 'node_modules/mermaid/dist/chunks/mermaid.esm.min'),
  join(out, 'assets/mermaid/chunks/mermaid.esm.min'), { recursive: true,
    filter: path => !path.endsWith('.map') });
const home = `${base}/introduction/`;
await writeFile(join(out, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${escape(home)}"><title>WASL Docs</title></head><body data-pagefind-ignore="all"><a href="${escape(home)}">Read WASL documentation</a></body></html>`);
await writeFile(join(out, '404.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | WASL Docs</title><link rel="stylesheet" href="${base}/assets/site.css"></head><body data-pagefind-ignore="all"><main><h1>Page not found</h1><p>This documentation page does not exist.</p><a href="${escape(home)}">Return to documentation</a></main></body></html>`);
if (siteUrl) {
  await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p => `<url><loc>${escape(`${siteUrl}${base}/${p.route}/`)}</loc></url>`).join('')}</urlset>`);
  await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}${base}/sitemap.xml\n`);
}
await writeFile(join(out, 'build-info.json'), JSON.stringify({ basePath: base, pages: pages.length }, null, 2));
const indexed = spawnSync(resolve(root, 'node_modules/.bin/pagefind'), ['--site', out], { stdio: 'inherit' });
if (indexed.status !== 0) throw new Error('Pagefind indexing failed', { cause: indexed.error });
console.log(`Built ${pages.length} public pages in dist/ (base: ${base || '/'}).`);
