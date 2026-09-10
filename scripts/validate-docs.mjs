import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { findMdx, inspectMdx, checkLink } from './docs-checks.mjs';

const root = process.cwd();
const failures = [];
const pages = new Map();
const navPages = new Set();
const docs = JSON.parse(await readFile(join(root, 'docs.json'), 'utf8'));
const files = await findMdx(root);
for (const file of files) {
  const route = relative(root, file).split(sep).join('/').replace(/\.mdx$/, '');
  const content = await readFile(file, 'utf8');
  const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  for (const key of ['title', 'description', 'icon']) {
    if (!frontmatter || !new RegExp(`^${key}:\\s*["']?[^\\s"']`, 'm').test(frontmatter[1])) {
      failures.push(`${route}: missing ${key} frontmatter`);
    }
  }
  try {
    const inspected = inspectMdx(content);
    pages.set(route, { ...inspected, icon: content.match(/^icon:\s*["']?([^"'\n]+)/m)?.[1] });
    failures.push(...inspected.jsonErrors.map(error => `${route}: ${error}`));
  } catch (error) {
    failures.push(`${route}: ${error.message}`);
    pages.set(route, { anchors: new Set(), links: [] });
  }
  for (const diagram of content.matchAll(/```mermaid\s*\n([\s\S]*?)```/g)) {
    const lines = diagram[1].trim().split('\n');
    if (/flowchart LR/.test(lines[0]) && lines.filter(line => /-->|-\./.test(line)).length > 5) {
      failures.push(`${route}: long horizontal Mermaid flow; use flowchart TB`);
    }
  }
}
function visitNavigation(nodes) {
  for (const node of nodes ?? []) {
    if (typeof node !== 'object' || !node) continue;
    const icons = new Map();
    for (const route of node.pages ?? []) {
      if (typeof route !== 'string') continue;
      if (navPages.has(route)) failures.push(`Duplicate navigation page: ${route}`);
      navPages.add(route);
      const page = pages.get(route);
      if (!page) failures.push(`Missing navigation page: ${route}`);
      if (!page?.icon) continue;
      if (icons.has(page.icon)) failures.push(`Group ${node.group}: duplicate icon ${page.icon}`);
      icons.set(page.icon, route);
    }
    visitNavigation(node.groups);
    visitNavigation(node.pages);
  }
}
visitNavigation(docs.navigation?.tabs);
const assets = new Set();
async function findAssets(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ['node_modules', '_logs'].includes(entry.name)) continue;
    const file = join(directory, entry.name);
    if (entry.isDirectory()) await findAssets(file);
    else if (/\.(svg|png|jpe?g|webp|gif|pdf|zip|json)$/.test(entry.name)) assets.add(relative(root, file).split(sep).join('/'));
  }
}
await findAssets(root);
for (const [route, page] of pages) {
  if (!navPages.has(route)) failures.push(`Page missing from navigation: ${route}`);
  for (const link of page.links) {
    const error = checkLink(link, route, pages, assets);
    if (error) failures.push(`${route}: ${error}`);
  }
}
for (const link of [docs.favicon, docs.logo?.light, docs.logo?.dark, ...Object.values(docs.navbar?.links ?? {}).map(item => item.href), docs.navbar?.primary?.href].filter(Boolean)) {
  const error = checkLink(link, 'introduction', pages, assets);
  if (error) failures.push(`docs.json: ${error}`);
}
if (failures.length) {
  console.error(`Documentation validation found ${failures.length} issue(s):\n${failures.map(error => `- ${error}`).join('\n')}`);
  process.exitCode = 1;
} else console.log(`Documentation validation passed for ${pages.size} pages: navigation, MDX links, anchors, assets, frontmatter, icons, and JSON examples.`);
