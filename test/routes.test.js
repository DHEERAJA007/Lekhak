import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';

const impactFile = path.join(os.tmpdir(), `lekhak-impact-${process.pid}.json`);
process.env.IMPACT_FILE = impactFile;

let server;
let base;

before(async () => {
  const { createApp } = await import('../server/app.js');
  const config = { port: 0, trustProxy: false, llm: { provider: 'none', enabled: false, apiKey: '', keyVar: null, model: null } };
  server = createApp(config).listen(0);
  await new Promise((r) => server.once('listening', r));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.close();
  fs.rmSync(impactFile, { force: true });
});

const post = (route, body) =>
  fetch(base + route, { method: 'POST', headers: { 'content-type': 'application/json' }, body: typeof body === 'string' ? body : JSON.stringify(body) });

const TRICKY_TYPES = ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'valueOf', '', null, 42, ['pension'], { a: 1 }];

test('tricky letter types are refused on every route, and the server stays up', async () => {
  for (const type of TRICKY_TYPES) {
    assert.equal((await post('/api/extract', { text: 'My name is Ravi', type })).status, 400, `extract ${JSON.stringify(type)}`);
    assert.equal((await post('/api/read-id', { image: 'data:image/png;base64,AAAA', type, key: 'reference_number' })).status, 400);
    assert.equal((await post('/api/impact/letter', { type, lang: 'te', facts: 3 })).status, 400);
  }
  assert.equal((await fetch(`${base}/healthz`)).status, 200);
});

test('extract works without an AI key and finds facts', async () => {
  const res = await post('/api/extract', { text: 'My name is Ravi. Kondapur village, Medak mandal. Pension ID 4471 2290.', type: 'pension' });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.mode, 'rules');
  assert.equal(body.facts.name.value, 'Ravi');
  assert.equal(body.facts.reference_number.value, '4471 2290');
});

test('bad input gets clear errors', async () => {
  assert.equal((await post('/api/extract', '{bad')).status, 400);
  assert.equal((await post('/api/extract', { text: 'a'.repeat(5001), type: 'pension' })).status, 413);
  assert.equal((await post('/api/extract', { text: 'a'.repeat(70000), type: 'pension' })).status, 413);
  assert.equal((await post('/api/spell', { values: ['Ravi'], to: 'en' })).status, 400);
  assert.equal((await post('/api/translate', { text: 'x', to: 'fr' })).status, 400);
  assert.equal((await post('/api/read', { image: 'not a photo', lang: 'te' })).status, 400);
  assert.equal((await fetch(`${base}/api/nothing`)).status, 404);
});

test('AI routes say clearly when no key is set', async () => {
  assert.equal((await post('/api/translate', { text: 'hello', to: 'te' })).status, 503);
  assert.equal((await post('/api/spell', { values: { name: 'Ravi' }, to: 'te' })).status, 503);
  assert.equal((await post('/api/formal', { text: 'hello', lang: 'en' })).status, 503);
  assert.equal((await post('/api/formal', { text: 'hello', lang: 'fr' })).status, 400);
  assert.equal((await post('/api/read', { image: 'data:image/png;base64,AAAA', lang: 'te' })).status, 503);
});

test('impact counts a valid letter and the app page loads', async () => {
  assert.equal((await post('/api/impact/letter', { type: 'pension', lang: 'te', facts: 5 })).status, 200);
  const impact = await (await fetch(`${base}/api/impact`)).json();
  assert.equal(impact.letters, 1);
  assert.equal(Object.getPrototypeOf(impact.byForm), Object.prototype);
  const page = await fetch(`${base}/`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Lekhak/);
  const sw = await fetch(`${base}/sw.js`);
  assert.equal(sw.status, 200);
  assert.match(sw.headers.get('content-type'), /javascript/);
});

test('security headers and gzip are on', async () => {
  const res = await fetch(`${base}/js/app.js`, { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(res.headers.get('content-encoding'), 'gzip');
  assert.match(res.headers.get('content-security-policy'), /default-src 'self'/);
  assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.match(res.headers.get('permissions-policy'), /microphone=\(self\)/);
});
