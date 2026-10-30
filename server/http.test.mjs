import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

test('o site e o formulário funcionam pelo servidor HTTP de produção', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'mlp-http-test-'));
  process.env.LEADS_DIR = dir; process.env.PORT = '0'; process.env.HOST = 'localhost';
  process.argv.push('--production');
  const { server } = await import('./index.mjs');
  if (!server.listening) await once(server, 'listening');
  const base = `http://localhost:${server.address().port}`;
  try {
    for (const route of ['/', '/empresa', '/solucoes/erp', '/solucoes/software-sob-medida', '/solucoes/outsourcing', '/contato', '/privacidade']) {
      const response = await fetch(base + route);
      assert.equal(response.status, 200, route);
      assert.ok((await response.text()).includes('<div id="root"></div>'));
    }
    assert.equal((await fetch(base + '/pagina-inexistente')).status, 404);
    assert.equal((await fetch(base + '/server/data/leads.jsonl')).status, 404);
    assert.equal((await fetch(base + '/.env')).status, 404);
    assert.equal((await fetch(base + '/api/leads')).status, 405);
    const payload = { name: 'Teste local', company: 'Empresa de teste', email: 'teste@example.com', phone: '(11) 99999-0000', interest: 'Software sob medida', consent: true, submissionId: randomUUID(), source: '/contato' };
    const post = (data, origin = base) => fetch(base + '/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: JSON.stringify(data) });
    assert.equal((await post({ ...payload, consent: false })).status, 422);
    assert.equal((await post(payload, 'https://outro-site.invalid')).status, 403);
    const response = await post(payload);
    assert.equal(response.status, 201);
    const result = await response.json();
    assert.match(result.protocol, /^MLP-[A-F0-9]{8}$/);
    assert.equal((await post(payload)).status, 200);
    const rows = (await readFile(path.join(dir, 'leads.jsonl'), 'utf8')).trim().split('\n');
    assert.equal(rows.length, 1);
    assert.equal(JSON.parse(rows[0]).email, payload.email);
  } finally {
    await new Promise(resolve => server.close(resolve));
    assert.equal(path.dirname(path.resolve(dir)), path.resolve(tmpdir()));
    assert.ok(path.basename(dir).startsWith('mlp-http-test-'));
    await rm(dir, { recursive: true });
  }
});
