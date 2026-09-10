import { readFile } from 'node:fs/promises';
import { compile } from '@mdx-js/mdx';
import { findMdx, stripFrontmatter } from './docs-checks.mjs';

const files = await findMdx(process.cwd());
const failures = [];
for (const file of files) {
  try { await compile(stripFrontmatter(await readFile(file, 'utf8'))); }
  catch (error) { failures.push(`${file}: ${error.message}`); }
}
if (failures.length) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else console.log(`MDX compilation passed for ${files.length} pages.`);
