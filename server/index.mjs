import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile, stat } from 'node:fs/promises';
import { createReadStream, existsSync } from 'node:fs';
import { createLeadStore, createRateLimiter, validateLead } from './lead-service.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
if (typeof process.loadEnvFile === 'function' && existsSync(path.join(root, '.env'))) process.loadEnvFile(path.join(root, '.env'));
const production = process.argv.includes('--production');
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const store = createLeadStore(path.resolve(process.env.LEADS_DIR || path.join(root, 'server', 'data')));
const allow = createRateLimiter();
const vite = production ? null : await (await import('vite')).createServer({ root, server: { middlewareMode: true }, appType: 'spa' });
const mimeTypes = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const validRoutes = new Set(['/', '/empresa', '/contato', '/privacidade', '/solucoes/erp', '/solucoes/software-sob-medida', '/solucoes/outsourcing']);
function json(res, status, body) { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); }

async function notify(record) {
  if (!process.env.LEAD_WEBHOOK_URL) return;
  try {
    const endpoint = new URL(process.env.LEAD_WEBHOOK_URL);
    if (endpoint.protocol !== 'https:') throw new Error('HTTPS required');
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(process.env.LEAD_WEBHOOK_TOKEN ? { Authorization: `Bearer ${process.env.LEAD_WEBHOOK_TOKEN}` } : {}) }, body: JSON.stringify(record), signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error('Webhook response');
  } catch { console.error('Contato registrado localmente; a notificação comercial não foi entregue. Verifique a integração configurada.'); }
}

export const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  if (production) {
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'; form-action 'self'");
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  }
  let url;
  try { url = new URL(req.url, 'http://localhost'); } catch { return json(res, 400, { error: 'Endereço inválido.' }); }
  if (url.pathname === '/api/health' && req.method === 'GET') return json(res, 200, { status: 'ok', service: 'mlp-informatica' });
  if (url.pathname === '/api/leads') {
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return json(res, 405, { error: 'Método não permitido.' }); }
    if (!allow(req.socket.remoteAddress || 'local')) { res.setHeader('Retry-After', '900'); return json(res, 429, { error: 'Muitas tentativas. Aguarde alguns minutos ou entre em contato pelo telefone.' }); }
    if (req.headers.origin) {
      let origin;
      try { origin = new URL(req.headers.origin); } catch { return json(res, 403, { error: 'Origem não permitida.' }); }
      const expectedOrigin = process.env.PUBLIC_ORIGIN;
      if (expectedOrigin ? origin.origin !== expectedOrigin : origin.host !== req.headers.host) return json(res, 403, { error: 'Origem não permitida.' });
    }
    if (!req.headers['content-type']?.startsWith('application/json')) return json(res, 415, { error: 'Formato de envio inválido.' });
    try {
      const chunks = []; let size = 0;
      for await (const chunk of req) { size += chunk.length; if (size > 16000) return json(res, 413, { error: 'A mensagem excede o tamanho permitido.' }); chunks.push(chunk); }
      let payload;
      try { payload = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return json(res, 400, { error: 'Dados inválidos. Atualize a página e tente novamente.' }); }
      const validated = validateLead(payload);
      if (validated.spam) return json(res, 400, { error: 'Não foi possível enviar este formulário.' });
      if (validated.error) return json(res, 422, { error: validated.error });
      const { record, created } = await store.save(validated.lead);
      if (created) void notify(record);
      return json(res, created ? 201 : 200, { success: true, protocol: record.protocol });
    } catch { return json(res, 500, { error: 'Não foi possível registrar agora. Tente novamente ou fale pelo telefone.' }); }
  }
  if (url.pathname.startsWith('/api/')) return json(res, 404, { error: 'Recurso não encontrado.' });
  if (url.pathname.startsWith('/server') || url.pathname.startsWith('/.env') || url.pathname.startsWith('/.git')) return json(res, 404, { error: 'Recurso não encontrado.' });
  if (!production) return vite.middlewares(req, res, () => { res.statusCode = 404; res.end('Not found'); });
  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Método não permitido.' });
  try {
    const dist = existsSync(path.join(root, 'dist', 'client', 'index.html')) ? path.join(root, 'dist', 'client') : path.join(root, 'dist');
    let relative;
    try { relative = decodeURIComponent(url.pathname).replace(/^\/+/, ''); } catch { return json(res, 400, { error: 'Endereço inválido.' }); }
    let file = path.resolve(dist, relative || 'index.html');
    if (file !== dist && !file.startsWith(dist + path.sep)) return json(res, 403, { error: 'Acesso não permitido.' });
    let fileStat;
    try { fileStat = await stat(file); } catch { /* Client routes are rendered by React. */ }
    if (!fileStat?.isFile()) {
      if (path.extname(relative)) { res.statusCode = 404; return res.end('Not found'); }
      file = path.join(dist, 'index.html'); fileStat = await stat(file);
      if (!validRoutes.has(url.pathname.replace(/\/$/, '') || '/')) res.statusCode = 404;
    }
    res.setHeader('Content-Type', (mimeTypes[path.extname(file)] || 'application/octet-stream') + (['.html', '.css', '.js', '.json'].includes(path.extname(file)) ? '; charset=utf-8' : ''));
    res.setHeader('Cache-Control', file.includes(path.sep + 'assets' + path.sep) ? 'public, max-age=31536000, immutable' : 'no-cache');
    res.setHeader('Content-Length', fileStat.size);
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).pipe(res);
  } catch { res.statusCode = 500; res.end('Não foi possível carregar o site.'); }
});
server.requestTimeout = 20000;
server.headersTimeout = 15000;
server.on('error', error => { console.error(error.code === 'EADDRINUSE' ? `A porta ${port} já está em uso. Defina PORT com outra porta disponível.` : error.message); process.exit(1); });
server.listen(port, host, () => console.log(`\n  MLP Informática · ${production ? 'Produção local' : 'Desenvolvimento'}\n  Local: http://${host === '127.0.0.1' ? 'localhost' : host}:${port}\n`));
async function close() { await vite?.close(); server.close(() => process.exit(0)); }
process.on('SIGINT', close);
process.on('SIGTERM', close);
