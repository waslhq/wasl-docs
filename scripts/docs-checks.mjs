import { readdir } from 'node:fs/promises';
import { join, posix } from 'node:path';
import { createProcessor } from '@mdx-js/mdx';
import GithubSlugger from 'github-slugger';

export async function findMdx(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ['node_modules', '_logs', 'dist'].includes(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await findMdx(path));
    else if (entry.name.endsWith('.mdx')) files.push(path);
  }
  return files;
}

export function stripFrontmatter(content) {
  return content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
}

function plainText(node) {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  return (node.children ?? []).map(plainText).join('');
}

export function inspectMdx(content) {
  const tree = createProcessor().parse(stripFrontmatter(content));
  const slugger = new GithubSlugger();
  const anchors = new Set();
  const links = [];
  const jsonErrors = [];
  const definitions = new Map();
  const references = [];
  function visit(node) {
    if (node.type === 'heading') anchors.add(slugger.slug(plainText(node)));
    if (node.type === 'link' || node.type === 'image') links.push(node.url);
    if (node.type === 'definition') definitions.set(node.identifier, node.url);
    if (node.type === 'linkReference' || node.type === 'imageReference') references.push(node.identifier);
    for (const attr of node.attributes ?? []) {
      if (typeof attr.value !== 'string') continue;
      if (['href', 'src'].includes(attr.name)) links.push(attr.value);
      if (attr.name === 'id') anchors.add(attr.value);
    }
    if (node.type === 'code' && node.lang === 'json') {
      try { JSON.parse(node.value); }
      catch (error) { jsonErrors.push(`JSON block at body line ${node.position.start.line}: ${error.message}`); }
    }
    for (const child of node.children ?? []) visit(child);
  }
  visit(tree);
  for (const reference of references) {
    if (!definitions.has(reference)) throw new Error(`Undefined link reference: ${reference}`);
    links.push(definitions.get(reference));
  }
  return { anchors, links, jsonErrors };
}

export function checkLink(link, sourceRoute, pages, assets = new Set()) {
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(link)) return null;
  let decoded;
  try { decoded = decodeURIComponent(link); }
  catch { return `Invalid URL encoding: ${link}`; }
  const [pathAndQuery, anchor] = decoded.split('#');
  const path = pathAndQuery.split('?')[0];
  if (path && !path.startsWith('/')) return `Internal link must be root-absolute: ${link}`;
  if (/\.mdx?$/.test(path)) return `Page link must be extensionless: ${link}`;
  const route = path ? posix.normalize(path).replace(/^\//, '').replace(/\/$/, '') : sourceRoute;
  if (assets.has(route)) return null;
  const target = pages.get(route);
  if (!target) return `Missing internal target: ${link}`;
  if (anchor && !target.anchors.has(anchor)) return `Missing anchor: ${link}`;
  return null;
}
