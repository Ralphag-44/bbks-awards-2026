#!/usr/bin/env node
/* Servidor local do estúdio.
   Uso:  node intro/ferramentas/servir.mjs [porta]     → http://localhost:5173
   A página recarrega sozinha quando qualquer arquivo de intro/ muda. */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { join, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.json': 'application/json',
};

export function servir(porta = 5173, { recarga = true } = {}) {
  const ouvintes = new Set();
  if (recarga) {
    let espera;
    watch(RAIZ, { recursive: true }, (_, arq) => {
      if (!arq || /^(saida|preinfo)[/\\]|~$|\.swp$/.test(arq)) return;
      clearTimeout(espera);
      espera = setTimeout(() => ouvintes.forEach((r) => r.write('data: mudou\n\n')), 150);
    });
  }
  const srv = createServer(async (req, res) => {
    const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (url === '/__mudou') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
      res.write(': ok\n\n');
      ouvintes.add(res);
      req.on('close', () => ouvintes.delete(res));
      return;
    }
    const arq = normalize(join(RAIZ, url.endsWith('/') ? url + 'index.html' : url));
    if (!arq.startsWith(RAIZ)) { res.writeHead(403).end(); return; }
    try {
      if ((await stat(arq)).isDirectory()) { res.writeHead(302, { location: url + '/' }).end(); return; }
      res.writeHead(200, { 'content-type': TIPOS[extname(arq)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(await readFile(arq));
    } catch {
      res.writeHead(404).end('não encontrado');
    }
  });
  return new Promise((ok) => srv.listen(porta, '127.0.0.1', () => ok(srv)));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const porta = Number(process.argv[2]) || 5173;
  await servir(porta);
  console.log(`Estúdio em http://localhost:${porta}/  (Ctrl+C para sair)`);
}
