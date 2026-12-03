/**
 * Static server tối giản để xem bản HTML/CSS/JS thuần trong thư mục site/.
 * Chạy: ELECTRON_RUN_AS_NODE=1 <electron> scripts/serve-site.mjs [port]
 */
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { readFile, stat } from 'node:fs/promises';

const port = Number(process.argv[2] || 8450);
const root = resolve('site');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://localhost:${port}`);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';
    const filePath = normalize(join(root, pathname));
    if (!filePath.startsWith(root)) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }
    let finalPath = filePath;
    try {
      const info = await stat(finalPath);
      if (info.isDirectory()) finalPath = join(finalPath, 'index.html');
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end('<meta charset="utf-8"><p>Không tìm thấy tệp.</p>');
      return;
    }
    const content = await readFile(finalPath);
    response.writeHead(200, { 'Content-Type': types[extname(finalPath)] || 'application/octet-stream' });
    response.end(content);
  } catch (error) {
    response.writeHead(500);
    response.end(String(error));
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Sử Việt static site: http://127.0.0.1:${port}/pages/index.html`);
});
