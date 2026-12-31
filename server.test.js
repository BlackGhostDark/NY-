'use strict';

const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const { createServer } = require('./server');

const password = 'test-password-for-local-check';
const server = createServer(password);
let baseUrl;

test('requires a password at startup', () => {
  assert.throws(() => createServer(''), /SITE_PASSWORD must be set/);
});

before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('requires a password before returning the page', async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 401);
  assert.match(response.headers.get('www-authenticate'), /^Basic /);
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('serves the page only with the configured password', async () => {
  const authorization = `Basic ${Buffer.from(`visitor:${password}`).toString('base64')}`;
  const response = await fetch(baseUrl, { headers: { authorization } });
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(await response.text(), /<title>Para ti<\/title>/);
});

test('rejects an incorrect password', async () => {
  const authorization = `Basic ${Buffer.from('visitor:incorrect').toString('base64')}`;
  const response = await fetch(baseUrl, { headers: { authorization } });
  assert.equal(response.status, 401);
});

test('does not expose other paths', async () => {
  const authorization = `Basic ${Buffer.from(`visitor:${password}`).toString('base64')}`;
  const response = await fetch(`${baseUrl}/index.html/other`, { headers: { authorization } });
  assert.equal(response.status, 404);
});
