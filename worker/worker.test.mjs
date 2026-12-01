import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { build } from 'esbuild';

const bundle = await build({ entryPoints: ['worker/index.js'], bundle: true, write: false, format: 'esm', platform: 'neutral', define: { __ASSET_MANIFEST__: JSON.stringify({ '/index.html': { type: 'text/html', body: Buffer.from('<main>MLP fixture</main>').toString('base64') } }) } });
const { default: worker } = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].contents).toString('base64')}`);
const origin = 'https://mlp-test.example';
let requestNumber = 0;
const lead = () => ({ name: 'Teste sintético', company: 'Empresa fictícia', email: 'teste@example.test', phone: '(11) 99999-0000', interest: 'Software sob medida', consent: true, submissionId: randomUUID(), source: '/contato' });
function post(data, extra = {}) {
  return new Request(origin + '/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin, 'CF-Connecting-IP': `192.0.2.${++requestNumber}`, ...extra }, body: JSON.stringify(data) });
}
const context = { waitUntil(promise) { return promise; } };
async function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(await readFile('drizzle/0000_low_roland_deschain.sql', 'utf8'));
  return { sqlite, binding: { prepare(sql) { return { bind(...args) { return { async run() { const result = sqlite.prepare(sql).run(...args); return { meta: { changes: result.changes } }; }, async first() { return sqlite.prepare(sql).get(...args) ?? null; } }; } }; } } };
}

test('Worker grava em SQLite com a migração real e devolve o mesmo protocolo no reenvio', async () => {
  const db = await database();
  try {
    const payload = lead();
    const first = await worker.fetch(post(payload), { DB: db.binding }, context);
    assert.equal(first.status, 201);
    const result = await first.json();
    assert.match(result.protocol, /^MLP-[A-F0-9]{8}$/);
    const duplicate = await worker.fetch(post(payload), { DB: db.binding }, context);
    assert.equal(duplicate.status, 200);
    assert.deepEqual(await duplicate.json(), result);
    assert.equal(db.sqlite.prepare('SELECT count(*) AS total FROM leads').get().total, 1);
    const stored = JSON.parse(db.sqlite.prepare('SELECT payload FROM leads').get().payload);
    assert.equal(stored.email, payload.email);
    assert.equal(stored.consent, true);
  } finally { db.sqlite.close(); }
});

test('Worker rejeita dados inválidos, origem externa e tamanho excessivo sem acessar o banco', async () => {
  assert.equal((await worker.fetch(post({ ...lead(), consent: false }), {}, context)).status, 422);
  assert.equal((await worker.fetch(post(lead(), { Origin: 'https://outro.example' }), {}, context)).status, 403);
  assert.equal((await worker.fetch(post(lead()), {}, context)).status, 503);
  assert.equal((await worker.fetch(post({ ...lead(), message: 'x'.repeat(17000) }), {}, context)).status, 413);
  assert.equal((await worker.fetch(post(lead(), { 'Content-Type': 'text/plain' }), {}, context)).status, 415);
  assert.equal((await worker.fetch(post({ ...lead(), website: 'spam' }), {}, context)).status, 400);
});

test('Worker não expõe contatos e entrega rotas e cabeçalhos de privacidade', async () => {
  const denied = await worker.fetch(new Request(origin + '/api/leads'), {}, context);
  assert.equal(denied.status, 405);
  assert.equal(denied.headers.get('cache-control'), 'no-store');
  for (const route of ['/', '/empresa', '/contato', '/privacidade', '/solucoes/erp']) {
    const response = await worker.fetch(new Request(origin + route), {}, context);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.match(response.headers.get('content-security-policy'), /default-src 'self'/);
  }
  for (const route of ['/.env', '/server/data/leads.jsonl', '/api/contacts', '/pagina-inexistente']) assert.equal((await worker.fetch(new Request(origin + route), {}, context)).status, 404);
  const head = await worker.fetch(new Request(origin + '/', { method: 'HEAD' }), {}, context);
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});
