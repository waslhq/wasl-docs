import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.wasm': 'application/wasm',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.pf_meta': 'application/octet-stream', '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream' };
export function createPreviewServer(directory, basePath = '') {
  const root = resolve(directory);
  return createServer(async (req, res) => {
    try {
      if (!['GET', 'HEAD'].includes(req.method)) {
        res.writeHead(405, { Allow: 'GET, HEAD' }); res.end(); return;
      }
      const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (basePath && path === basePath) {
        res.writeHead(308, { Location: `${basePath}/` }); res.end(); return;
      }
      if (basePath && !path.startsWith(`${basePath}/`)) throw new Error('Outside base path');
      let file = resolve(root, `.${path.slice(basePath.length)}`);
      if (file !== root && !file.startsWith(root + sep)) throw new Error('Outside site');
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : data);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(req.method === 'HEAD' ? undefined : await readFile(join(root, '404.html')));
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../../dist/', import.meta.url));
  const { basePath } = JSON.parse(await readFile(join(root, 'build-info.json'), 'utf8'));
  const args = process.argv.slice(2);
  const portAt = args.indexOf('--port');
  const port = Number(portAt < 0 ? process.env.PORT || 3333 : args[portAt + 1]);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid preview port');
  createPreviewServer(root, basePath).listen(port, '127.0.0.1',
    () => console.log(`Docs preview: http://localhost:${port}${basePath}/`));
}
