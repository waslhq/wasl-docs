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

function balanced(value, open, close) {
  let depth = 0;
  for (const character of value) {
    if (character === open) depth += 1;
    if (character === close) depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

const allowedStarts = /^(flowchart|graph|sequenceDiagram|stateDiagram(?:-v2)?|erDiagram|journey|classDiagram)\b/;
const diagrams = [];
const failures = [];

for (const source of walk(docsRoot)) {
  const text = fs.readFileSync(source, 'utf8');
  for (const match of text.matchAll(/```mermaid\s*\n([\s\S]*?)\n```/g)) {
    const body = match[1].trim();
    diagrams.push(path.relative(root, source));
    const firstLine = body.split('\n', 1)[0].trim();
    if (!allowedStarts.test(firstLine)) failures.push(`${path.relative(root, source)}: unsupported diagram declaration "${firstLine}"`);
    for (const [open, close] of [['[', ']'], ['(', ')'], ['{', '}']]) {
      if (!balanced(body, open, close)) failures.push(`${path.relative(root, source)}: unbalanced ${open}${close}`);
    }
    if (!/-->|->>|---|==>/.test(body)) failures.push(`${path.relative(root, source)}: no edge found`);
  }
}

if (diagrams.length < 3) failures.push(`expected at least 3 Mermaid diagrams, found ${diagrams.length}`);

if (failures.length) {
  console.error('Mermaid check failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Mermaid check passed: ${diagrams.length} diagrams in ${new Set(diagrams).size} files.`);
