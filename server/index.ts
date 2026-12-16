// Serverul de productie: API-ul si aplicatia construita cu "npm run build".
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleApi } from './api.ts';

const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const TYPES: Record<string, string> = {
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.wasm': 'application/wasm',
};

async function findFile(url: string) {
  try {
    const file = join(DIST, decodeURIComponent(url.split('?')[0]));
    if (file.startsWith(DIST + sep) && (await stat(file)).isFile()) return file;
  } catch {
    // Adresa invalida sau fisier inexistent: raspundem cu pagina aplicatiei.
  }
  return join(DIST, 'index.html');
}

createServer(async (request, response) => {
  if (handleApi(request, response)) return;
  const file = await findFile(request.url ?? '/');
  const stream = createReadStream(file);
  stream.on('open', () => {
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    stream.pipe(response);
  });
  stream.on('error', () => {
    response.writeHead(404);
    response.end('Ruleaza intai "npm run build".');
  });
}).listen(PORT, () => console.log(`DroneZone: http://localhost:${PORT}`));
