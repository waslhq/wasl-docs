import { readFile } from 'node:fs/promises';
import { relative, sep } from 'node:path';
import { findMdx, stripFrontmatter } from './docs-checks.mjs';

const SKIP_PREFIXES = [
  'reference/release-notes',
  'policies/configuration-reference',
  'policies/reference/',
  'api-reference/management/'
];

export function findLongParagraphs(content, maxWords = 80) {
  const body = stripFrontmatter(content)
    .replace(/```[\s\S]*?```/g, '')
    .replace(/<figure>[\s\S]*?<\/figure>/g, '');
  const results = [];
  for (const raw of body.split(/\n\s*\n/)) {
    const block = raw.trim();
    if (!block || /^(?:#|\||<|-|\*|\d+\.|>)/.test(block)) continue;
    const words = block.split(/\s+/).length;
    if (words >= maxWords) results.push({ words, preview: block.slice(0, 72).replace(/\s+/g, ' ') });
  }
  return results;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const maxArg = args.find(a => a.startsWith('--max-words='));
  const maxWords = maxArg ? Number(maxArg.split('=')[1]) : 80;
  const targets = args.filter(a => !a.startsWith('--'));
  const root = process.cwd();
  const files = targets.length ? targets : await findMdx(root);
  const findings = [];
  for (const file of files) {
    const route = relative(root, file).split(sep).join('/').replace(/\.mdx$/, '');
    if (!targets.length && SKIP_PREFIXES.some(prefix => route.startsWith(prefix))) continue;
    const longs = findLongParagraphs(await readFile(file, 'utf8'), maxWords);
    if (longs.length) findings.push({ route, count: longs.length, max: Math.max(...longs.map(x => x.words)) });
  }
  findings.sort((a, b) => b.count - a.count || b.max - a.max);
  const totalBlocks = findings.reduce((sum, item) => sum + item.count, 0);
  if (!findings.length) {
    console.log(`Readability audit passed: 0 prose paragraphs >= ${maxWords} words.`);
  } else {
    console.log(`Readability audit: ${totalBlocks} prose paragraph(s) >= ${maxWords} words across ${findings.length} page(s):`);
    for (const item of findings.slice(0, 20)) {
      console.log(`  ${String(item.count).padStart(2)} block(s) (max ${String(item.max).padStart(3)}w) | ${item.route}.mdx`);
    }
    if (findings.length > 20) console.log(`  ... and ${findings.length - 20} more page(s).`);
    if (strict) process.exitCode = 1;
  }
}
