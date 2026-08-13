import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const docsRoot = path.join(root, 'docs');

function walk(directory) {
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return walk(absolute);
    return /\.(md|mdx)$/.test(entry.name) ? [absolute] : [];
  });
}

function candidatesForRoute(route) {
  const clean = route.replace(/^\/docs\/?/, '').replace(/\/$/, '');
  const base = path.join(docsRoot, clean);
  return clean === ''
    ? [path.join(docsRoot, 'index.md')]
    : [base, `${base}.md`, `${base}.mdx`, path.join(base, 'index.md'), path.join(base, 'index.mdx')];
}

function documentFor(candidates) {
  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile());
}

function resolveRelative(source, target) {
  const absolute = path.resolve(path.dirname(source), target);
  return documentFor([
    absolute,
    `${absolute}.md`,
    `${absolute}.mdx`,
    path.join(absolute, 'index.md'),
    path.join(absolute, 'index.mdx'),
  ]);
}

function slugify(value) {
  return value
    .replace(/[`*_~]/g, '')
    .replace(/<[^>]+>/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function anchorsFor(source) {
  const anchors = new Set();
  const counts = new Map();
  let inFence = false;
  for (const line of fs.readFileSync(source, 'utf8').split('\n')) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = line.match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/);
    if (!match) continue;
    const base = slugify(match[1]);
    if (!base) continue;
    const index = counts.get(base) ?? 0;
    counts.set(base, index + 1);
    anchors.add(index === 0 ? base : `${base}-${index}`);
  }
  return anchors;
}

const files = walk(docsRoot);
const failures = [];
const markdownLink = /\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const documentByPath = new Map(files.map((file) => [path.resolve(file), file]));

for (const source of [...files, ...['README.md', 'CONTRIBUTING.md'].map((name) => path.join(root, name)).filter(fs.existsSync)]) {
  const text = fs.readFileSync(source, 'utf8');
  for (const match of text.matchAll(markdownLink)) {
    let target = match[1].trim().replace(/^<|>$/g, '');
    if (!target || /^[a-z][a-z+.-]*:/i.test(target)) continue;
    const [pathname, fragment] = target.split('#', 2);
    let targetDocument;
    if (!pathname) {
      targetDocument = source;
    } else if (pathname.startsWith('/docs/') || pathname === '/docs') {
      targetDocument = documentFor(candidatesForRoute(pathname));
    } else {
      targetDocument = resolveRelative(source, pathname);
    }
    if (!targetDocument) {
      failures.push(`${path.relative(root, source)} -> ${target}`);
      continue;
    }
    if (fragment && !anchorsFor(targetDocument).has(slugify(decodeURIComponent(fragment)))) {
      failures.push(`${path.relative(root, source)} -> missing anchor ${target}`);
    }
  }
}

const routeStrings = [];
for (const source of [path.join(root, 'docusaurus.config.ts'), path.join(root, 'src/pages/index.tsx')]) {
  if (!fs.existsSync(source)) continue;
  const text = fs.readFileSync(source, 'utf8');
  for (const match of text.matchAll(/\/docs\/[A-Za-z0-9_./-]*/g)) routeStrings.push([source, match[0]]);
}
for (const [source, route] of routeStrings) {
  if (!documentFor(candidatesForRoute(route))) failures.push(`${path.relative(root, source)} -> ${route}`);
}

const metadata = new Map();
for (const source of files) {
  const relative = path.relative(docsRoot, source).replace(/\.mdx?$/, '');
  const text = fs.readFileSync(source, 'utf8');
  const frontmatter = text.match(/^---\n([\s\S]*?)\n---/);
  const title = frontmatter?.[1].match(/^title:\s*["']?(.+?)["']?\s*$/m)?.[1]?.trim();
  const explicitSlug = frontmatter?.[1].match(/^slug:\s*["']?(.+?)["']?\s*$/m)?.[1]?.trim();
  const route = explicitSlug ?? `/${relative.endsWith('/index') ? relative.slice(0, -6) : relative}`;
  const key = route.replace(/\/$/, '') || '/';
  if (metadata.has(`title:${title}`)) failures.push(`duplicate title "${title}" in ${path.relative(root, source)} and ${path.relative(root, metadata.get(`title:${title}`))}`);
  if (metadata.has(`route:${key}`)) failures.push(`duplicate route "${key}" in ${path.relative(root, source)} and ${path.relative(root, metadata.get(`route:${key}`))}`);
  metadata.set(`title:${title}`, source);
  metadata.set(`route:${key}`, source);
}

const sidebarText = fs.readFileSync(path.join(root, 'sidebars.ts'), 'utf8');
const sidebarIds = new Set([...sidebarText.matchAll(/['"]([a-z0-9_/-]+)['"]/gi)].map((match) => match[1]));
for (const source of files) {
  const id = path.relative(docsRoot, source).replace(/\.mdx?$/, '');
  if (!sidebarIds.has(id)) failures.push(`unlisted sidebar document ${path.relative(root, source)} (id ${id})`);
}

if (failures.length) {
  console.error('Documentation link/IA check failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Link/IA check passed: ${files.length} authored Markdown files scanned; sidebar and anchors checked.`);
