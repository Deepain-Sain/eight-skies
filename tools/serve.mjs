// A small web server, to play the game on your own computer:  node tools/serve.mjs [port]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';

const root = fileURLToPath(new URL('../docs/', import.meta.url)), port = +process.argv[2] || 8080;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

http.createServer((ask, answer) => {
  let file = path.join(root, path.normalize(decodeURIComponent(ask.url.split('?')[0])));
  if (!file.startsWith(root)) { answer.writeHead(403); answer.end(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { answer.writeHead(404); answer.end('not here'); return; }
  answer.writeHead(200, { 'content-type': TYPE[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(file).pipe(answer);
}).listen(port, () => console.log(`Eight Skies is at http://localhost:${port}`));
