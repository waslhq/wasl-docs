import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const root = process.cwd();
const failures = [];

async function findMdx(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const location = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await findMdx(location));
    if (entry.isFile() && entry.name.endsWith('.mdx')) files.push(location);
  }
  return files;
}

function routeFor(file) {
  return relative(root, file).split(sep).join('/').replace(/\.mdx$/, '');
}

function addNavigationPages(nodes, pages) {
  if (!Array.isArray(nodes)) return;
  for (const node of nodes) {
    if (!node || typeof node !== 'object') continue;
    addNavigationPages(node.groups, pages);
    for (const item of node.pages ?? []) {
      if (typeof item === 'string') pages.add(item);
      else addNavigationPages([item], pages);
    }
  }
}

const files = await findMdx(root);
const routes = new Set(files.map(routeFor));
const pages = new Set();
const icons = new Map();
const docsConfig = JSON.parse(await readFile(join(root, 'docs.json'), 'utf8'));
addNavigationPages(docsConfig.navigation?.tabs, pages);

for (const page of pages) {
  if (!routes.has(page)) failures.push(`Navigation references a missing page: ${page}`);
}

for (const file of files) {
  const content = await readFile(file, 'utf8');
  const route = routeFor(file);
  if (!/^---\n[\s\S]*?^title:\s*.+\n[\s\S]*?^description:\s*.+\n[\s\S]*?^icon:\s*.+\n---/m.test(content)) {
    failures.push(`${route} is missing required title, description, or icon frontmatter`);
  }
  const icon = content.match(/^icon:\s*["']?([^"'\n]+)["']?\s*$/m)?.[1];
  if (icon) icons.set(route, icon);

  const linkPattern = /\]\((\/[^\s)#]+)(?:#[^)\s]+)?\)/g;
  for (const match of content.matchAll(linkPattern)) {
    const target = decodeURIComponent(match[1]).replace(/\/$/, '');
    if (!target) continue;
    const targetRoute = target.slice(1);
    const exists = routes.has(targetRoute) || routes.has(`${targetRoute}/overview`);
    if (!exists) failures.push(`${route} links to a missing page: ${target}`);
  }

  for (const diagram of content.matchAll(/```mermaid\s*\n([\s\S]*?)```/g)) {
    const lines = diagram[1].trim().split('\n').map((line) => line.trim()).filter(Boolean);
    const relationshipCount = lines.filter((line) => line.includes('-->') || line.includes('-.')).length;
    if (lines[0] === 'flowchart LR' && relationshipCount > 5) {
      failures.push(`${route} has a long horizontal Mermaid flow (${relationshipCount} relationships); use flowchart TB`);
    }
  }
}

function validateGroupIcons(nodes) {
  if (!Array.isArray(nodes)) return;
  for (const node of nodes) {
    if (!node || typeof node !== 'object') continue;
    const routesInGroup = (node.pages ?? []).filter((item) => typeof item === 'string');
    const seen = new Map();
    for (const route of routesInGroup) {
      const icon = icons.get(route);
      if (!icon) continue;
      const priorRoute = seen.get(icon);
      if (priorRoute) {
        failures.push(`Navigation group "${node.group ?? node.tab}" reuses icon "${icon}" for ${priorRoute} and ${route}`);
      } else {
        seen.set(icon, route);
      }
    }
    validateGroupIcons(node.groups);
    validateGroupIcons(node.pages?.filter((item) => typeof item === 'object'));
  }
}

validateGroupIcons(docsConfig.navigation?.tabs);

if (failures.length) {
  console.error(`Documentation validation found ${failures.length} issue(s):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log(`Documentation validation passed for ${files.length} MDX pages and ${pages.size} navigation entries.`);
}
