'use strict';

const fs = require('node:fs');
const path = require('node:path');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2'
};

function createStaticHandler(publicDir) {
  const root = path.resolve(publicDir);

  return function serveStatic(req, res) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Metodo no permitido' }));
      return;
    }

    let rawPath;
    try {
      const parsed = new URL(req.url, 'http://localhost');
      rawPath = decodeURIComponent(parsed.pathname);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Ruta invalida');
      return;
    }

    if (rawPath.includes('\0')) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Ruta invalida');
      return;
    }

    if (rawPath === '/') {
      rawPath = '/index.html';
    }

    // Bloquear acceso a ficheros ocultos o directorios internos
    const segments = rawPath.split('/').filter(Boolean);
    for (const seg of segments) {
      if (seg.startsWith('.') || seg === '..') {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Acceso denegado');
        return;
      }
    }

    const candidate = path.resolve(root, '.' + rawPath);
    if (candidate !== root && !candidate.startsWith(root + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Acceso denegado');
      return;
    }

    fs.stat(candidate, (err, stat) => {
      if (err || !stat.isFile()) {
        // Fallback SPA solo si no tiene extension de recurso
        if (!path.extname(candidate)) {
          const fallback = path.join(root, 'index.html');
          return streamFile(fallback, req, res);
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('No encontrado');
        return;
      }
      streamFile(candidate, req, res, stat.size);
    });
  };
}

function streamFile(filePath, req, res, size) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = ext === '.html' ? 'no-cache, must-revalidate' : 'public, max-age=3600';

  const headers = {
    'Content-Type': mime,
    'Cache-Control': cacheControl
  };
  if (typeof size === 'number') {
    headers['Content-Length'] = size;
  }

  if (req.method === 'HEAD') {
    res.writeHead(200, headers);
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('No encontrado');
    } else {
      res.destroy();
    }
  });
  res.writeHead(200, headers);
  stream.pipe(res);
}

module.exports = {
  createStaticHandler
};
