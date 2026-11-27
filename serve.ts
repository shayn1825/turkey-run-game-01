// Gobble or Gone — tiny static server for local play-testing only.
// Serves game/ on http://localhost:8080. Not part of the entry's game.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = new URL('./game/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };

const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:8080');
  let path = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const file = join(ROOT, path);
  if (!existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(readFileSync(file));
});

server.listen(8080, () => console.log('Gobble or Gone at http://localhost:8080'));
