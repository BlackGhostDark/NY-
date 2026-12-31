'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, 'index.html'));

function createServer(password) {
  if (typeof password !== 'string' || password.length === 0) {
    throw new Error('SITE_PASSWORD must be set to a non-empty value.');
  }

  const expectedDigest = crypto.createHash('sha256').update(password, 'utf8').digest();

  return http.createServer((request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    response.setHeader('X-Frame-Options', 'DENY');
    response.setHeader('Referrer-Policy', 'no-referrer');

    const authorization = request.headers.authorization || '';
    const match = /^Basic\s+(.+)$/i.exec(authorization);
    const decoded = match ? Buffer.from(match[1], 'base64').toString('utf8') : '';
    const separator = decoded.indexOf(':');
    const suppliedPassword = separator >= 0 ? decoded.slice(separator + 1) : '';
    const suppliedDigest = crypto.createHash('sha256').update(suppliedPassword, 'utf8').digest();

    if (!match || separator < 0 || !crypto.timingSafeEqual(suppliedDigest, expectedDigest)) {
      response.writeHead(401, {
        'Content-Type': 'text/plain; charset=utf-8',
        'WWW-Authenticate': 'Basic realm="Acceso privado", charset="UTF-8"',
      });
      response.end('Se requiere contraseña para entrar.');
      return;
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      response.end();
      return;
    }

    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname !== '/' && pathname !== '/index.html') {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('No encontrado.');
      return;
    }

    response.writeHead(200, {
      'Content-Length': html.length,
      'Content-Type': 'text/html; charset=utf-8',
    });
    response.end(request.method === 'HEAD' ? undefined : html);
  });
}

if (require.main === module) {
  const password = process.env.SITE_PASSWORD;
  const port = Number(process.env.PORT || '3000');

  if (!password) {
    console.error('Configura SITE_PASSWORD en el entorno antes de iniciar el servidor.');
    process.exitCode = 1;
  } else if (!Number.isInteger(port) || port < 1 || port > 65535) {
    console.error('PORT debe ser un puerto válido.');
    process.exitCode = 1;
  } else {
    createServer(password).listen(port, '0.0.0.0', () => {
      console.log(`Servidor protegido escuchando en el puerto ${port}.`);
    });
  }
}

module.exports = { createServer };
