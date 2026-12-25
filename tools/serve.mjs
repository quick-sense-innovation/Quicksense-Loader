// Tiny static server for the demo: node tools/serve.mjs -> http://localhost:4173
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png' };
createServer(async (q, s) => {
  try {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') { s.writeHead(302, { location: '/demo/index.html' }); return s.end(); }
    const f = normalize(join(root, p)); if (!f.startsWith(root.replace(/[\\/]$/, '') + sep)) throw 0;
    const b = await readFile(f); s.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b);
  } catch { s.writeHead(404); s.end('Not found'); }
}).listen(4173, '127.0.0.1', () => console.log('http://localhost:4173'));
