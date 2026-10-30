import { validateLead } from '../shared/lead-validation.mjs';
const assets = __ASSET_MANIFEST__;
const decoded = new Map();
const windows = new Map();
const routes = new Set(['/', '/empresa', '/contato', '/privacidade', '/solucoes/erp', '/solucoes/software-sob-medida', '/solucoes/outsourcing']);
const headers = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'", 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });

async function notify(env, record) {
  if (!env.LEAD_WEBHOOK_URL) return;
  try {
    if (new URL(env.LEAD_WEBHOOK_URL).protocol !== 'https:') return;
    const response = await fetch(env.LEAD_WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(env.LEAD_WEBHOOK_TOKEN ? { Authorization: `Bearer ${env.LEAD_WEBHOOK_TOKEN}` } : {}) }, body: JSON.stringify(record), signal: AbortSignal.timeout(7000) });
    if (!response.ok) console.error('Notificação comercial não entregue; contato preservado no banco de dados.');
  } catch { console.error('Notificação comercial não entregue; contato preservado no banco de dados.'); }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/health') return json({ status: 'ok', service: 'mlp-informatica' });
    if (url.pathname === '/api/leads') {
      if (request.method !== 'POST') return json({ error: 'Método não permitido.' }, 405, { Allow: 'POST' });
      const origin = request.headers.get('Origin');
      if (origin && origin !== url.origin) return json({ error: 'Origem não permitida.' }, 403);
      const now = Date.now();
      for (const [key, value] of windows) if (now - value.start >= 900000) windows.delete(key);
      const key = request.headers.get('CF-Connecting-IP') || 'local';
      const rate = windows.get(key) || { start: now, count: 0 };
      rate.count++; windows.set(key, rate);
      if (windows.size > 5000) windows.delete(windows.keys().next().value);
      if (rate.count > 8) return json({ error: 'Muitas tentativas. Aguarde alguns minutos ou fale pelo telefone.' }, 429, { 'Retry-After': '900' });
      if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({ error: 'Formato de envio inválido.' }, 415);
      try {
        const reader = request.body?.getReader();
        if (!reader) return json({ error: 'Dados inválidos.' }, 400);
        const chunks = []; let total = 0;
        for (;;) { const { value, done } = await reader.read(); if (done) break; total += value.length; if (total > 16000) { await reader.cancel(); return json({ error: 'A mensagem excede o tamanho permitido.' }, 413); } chunks.push(value); }
        const bytes = new Uint8Array(total); let offset = 0;
        for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
        let input;
        try { input = JSON.parse(new TextDecoder().decode(bytes)); } catch { return json({ error: 'Dados inválidos. Atualize a página e tente novamente.' }, 400); }
        const result = validateLead(input);
        if (result.spam) return json({ error: 'Não foi possível enviar este formulário.' }, 400);
        if (result.error) return json({ error: result.error }, 422);
        if (!env.DB) return json({ error: 'O formulário está indisponível no momento. Fale conosco pelo telefone ou WhatsApp.' }, 503);
        const id = crypto.randomUUID();
        const record = { id, protocol: `MLP-${id.slice(0, 8).toUpperCase()}`, createdAt: new Date().toISOString(), ...result.lead };
        const saved = await env.DB.prepare('INSERT INTO leads (id, submission_id, protocol, created_at, payload) VALUES (?, ?, ?, ?, ?) ON CONFLICT(submission_id) DO NOTHING').bind(id, record.submissionId, record.protocol, record.createdAt, JSON.stringify(record)).run();
        const existing = await env.DB.prepare('SELECT protocol FROM leads WHERE submission_id = ?').bind(record.submissionId).first();
        if (!existing) throw new Error('Save failed');
        if (saved.meta.changes > 0) ctx.waitUntil(notify(env, record));
        return json({ success: true, protocol: existing.protocol }, saved.meta.changes > 0 ? 201 : 200);
      } catch { return json({ error: 'Não foi possível registrar agora. Tente novamente ou fale pelo telefone.' }, 500); }
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'Recurso não encontrado.' }, 404);
    if (!['GET', 'HEAD'].includes(request.method)) return json({ error: 'Método não permitido.' }, 405);
    let key = url.pathname;
    let status = 200;
    if (!assets[key]) {
      if (/\.[a-z\d]+$/i.test(key)) return new Response('Not found', { status: 404, headers });
      key = '/index.html';
      status = routes.has(url.pathname.replace(/\/$/, '') || '/') ? 200 : 404;
    }
    const asset = assets[key];
    if (!decoded.has(key)) decoded.set(key, Uint8Array.from(atob(asset.body), c => c.charCodeAt(0)));
    return new Response(request.method === 'HEAD' ? null : decoded.get(key), { status, headers: { ...headers, 'Content-Type': asset.type, 'Cache-Control': key.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' } });
  },
};
