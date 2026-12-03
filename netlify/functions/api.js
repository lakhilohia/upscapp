/* Telecom Act 2023 MCQ Arena — single Netlify Function (plain CommonJS, no npm deps).
   Routes: /api/<action>. Env vars (Netlify → Site settings → Environment):
   ADMIN_USER, ADMIN_PASSWORD, TOKEN_SECRET, CASHFREE_APP_ID, CASHFREE_SECRET_KEY,
   CASHFREE_ENV (sandbox|production), SITE_URL, PRICE_PER_DAY (default 1),
   SUPABASE_URL, SUPABASE_SERVICE_KEY (optional; in-memory fallback otherwise),
   HERMES_SECRET (shared secret for the custom payment-sync endpoint),
   plus any AI secret you reference, e.g. OMNIROUTER_API_KEY, GEMINI_API_KEY. */
'use strict';
const crypto = require('crypto');
const dns = require('dns').promises;
const net = require('net');

const ENV = process.env;
const SECRET = ENV.TOKEN_SECRET || ENV.ADMIN_PASSWORD || 'dev-only-secret-change-me';
const CF_BASE = (ENV.CASHFREE_ENV === 'production') ? 'https://api.cashfree.com/pg' : 'https://sandbox.cashfree.com/pg';
const PRICE = Math.max(1, parseInt(ENV.PRICE_PER_DAY || '1', 10));
const MAX_DAYS = 365;

// ---------------- DB adapter: Supabase table docs(col text, id text, data jsonb, primary key(col,id)) ----------------
const MEM = globalThis.__TA_MEM || (globalThis.__TA_MEM = {});
const useSB = !!(ENV.SUPABASE_URL && ENV.SUPABASE_SERVICE_KEY);
function sbHeaders(extra) { return Object.assign({ apikey: ENV.SUPABASE_SERVICE_KEY, Authorization: 'Bearer ' + ENV.SUPABASE_SERVICE_KEY, 'Content-Type': 'application/json' }, extra || {}); }
const db = {
  async get(col, id) {
    if (!useSB) return (MEM[col] || {})[id] || null;
    const r = await fetch(`${ENV.SUPABASE_URL}/rest/v1/docs?col=eq.${encodeURIComponent(col)}&id=eq.${encodeURIComponent(id)}&select=data`, { headers: sbHeaders() });
    const j = await r.json(); return j && j[0] ? j[0].data : null;
  },
  async put(col, id, data) {
    if (!useSB) { (MEM[col] = MEM[col] || {})[id] = data; return data; }
    await fetch(`${ENV.SUPABASE_URL}/rest/v1/docs`, { method: 'POST', headers: sbHeaders({ Prefer: 'resolution=merge-duplicates' }), body: JSON.stringify({ col, id, data }) });
    return data;
  },
  async del(col, id) {
    if (!useSB) { if (MEM[col]) delete MEM[col][id]; return; }
    await fetch(`${ENV.SUPABASE_URL}/rest/v1/docs?col=eq.${encodeURIComponent(col)}&id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: sbHeaders() });
  },
  async list(col, limit) {
    if (!useSB) return Object.values(MEM[col] || {}).slice(-(limit || 500));
    const r = await fetch(`${ENV.SUPABASE_URL}/rest/v1/docs?col=eq.${encodeURIComponent(col)}&select=data&limit=${limit || 500}`, { headers: sbHeaders() });
    const j = await r.json(); return Array.isArray(j) ? j.map(x => x.data) : [];
  }
};

// ---------------- helpers ----------------
const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const res = (code, body, extra) => ({ statusCode: code, headers: Object.assign({}, H, extra || {}), body: JSON.stringify(body) });
const b64u = b => Buffer.from(b).toString('base64url');
function sign(obj) { const p = b64u(JSON.stringify(obj)); return p + '.' + crypto.createHmac('sha256', SECRET).update(p).digest('base64url'); }
function verify(tok) {
  if (!tok || typeof tok !== 'string' || tok.indexOf('.') < 0) return null;
  const [p, s] = tok.split('.');
  const exp = crypto.createHmac('sha256', SECRET).update(p).digest('base64url');
  if (!safeEq(s, exp)) return null;
  try { const o = JSON.parse(Buffer.from(p, 'base64url').toString()); return (o.exp && o.exp < Date.now()) ? null : o; } catch (e) { return null; }
}
function safeEq(a, b) { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); }
const isPhone = p => /^[6-9]\d{9}$/.test(String(p || ''));
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n || 200);
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // IST date
const rid = n => crypto.randomBytes(n || 12).toString('hex');
function isAdmin(ev) { const a = (ev.headers.authorization || ev.headers.Authorization || '').replace(/^Bearer\s+/i, ''); const o = verify(a); return !!(o && o.role === 'admin'); }
function ip(ev) { return (ev.headers['x-nf-client-connection-ip'] || ev.headers['x-forwarded-for'] || 'x').split(',')[0].trim(); }
const RL = globalThis.__TA_RL || (globalThis.__TA_RL = {});
function limited(key, max, winMs) { const now = Date.now(); const e = RL[key] = (RL[key] || []).filter(t => now - t < winMs); if (e.length >= max) return true; e.push(now); return false; }

const isDk = k => /^[a-f0-9]{20,64}$/.test(String(k || ''));
// A pass is bound to the device that paid (dk = random device key kept in that browser).
// Passes from Hermes push have no device yet: the first device that syncs with that mobile gets bound.
async function grantPass(phone, days, source, ref, dk) {
  const cur = (await db.get('passes', phone)) || { phone, until: 0, history: [] };
  cur.devices = cur.devices || [];
  if (isDk(dk) && cur.devices.indexOf(dk) < 0) cur.devices.push(dk);
  const base = Math.max(Date.now(), cur.until || 0);
  cur.until = base + days * 86400e3;
  cur.history = (cur.history || []).concat([{ days, source, ref, at: Date.now() }]).slice(-50);
  await db.put('passes', phone, cur);
  return { until: cur.until, token: sign({ role: 'vip', phone, exp: cur.until }) };
}

// ---------------- SSRF-safe outbound fetch for custom endpoints ----------------
function privateIp(a) {
  if (net.isIPv6(a)) { const l = a.toLowerCase(); return l === '::1' || l.startsWith('fc') || l.startsWith('fd') || l.startsWith('fe80') || l.startsWith('::ffff:127.') || l.startsWith('::ffff:10.') || l.startsWith('::ffff:192.168.') || l === '::'; }
  const p = a.split('.').map(Number);
  return p[0] === 10 || p[0] === 127 || p[0] === 0 || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) || p[0] >= 224;
}
async function safeUrl(u) {
  let url; try { url = new URL(u); } catch (e) { throw new Error('Invalid URL'); }
  if (url.protocol !== 'https:') throw new Error('Only https:// endpoints are allowed');
  if (/^(localhost|metadata|metadata\.google\.internal)$/i.test(url.hostname)) throw new Error('Blocked host');
  const addrs = net.isIP(url.hostname) ? [{ address: url.hostname }] : await dns.lookup(url.hostname, { all: true });
  if (!addrs.length || addrs.some(a => privateIp(a.address))) throw new Error('Private/local network addresses are blocked');
  return url.toString();
}
async function outFetch(u, opts) {
  const safe = await safeUrl(u);
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 25000);
  try { const r = await fetch(safe, Object.assign({ redirect: 'manual', signal: ctl.signal }, opts)); if (r.status >= 300 && r.status < 400) throw new Error('Redirects are not followed'); return r; }
  finally { clearTimeout(t); }
}
function resolveSecret(ref) {
  const m = /^\$\{([A-Z0-9_]{2,64})\}$/.exec(String(ref || '').trim());
  if (!m) return '';
  return ENV[m[1]] || '';
}

const DEFAULT_PROVIDERS = [
  { id: 'gemini', name: 'Google Gemini (OpenAI-compatible)', url: 'https://generativelanguage.googleapis.com/v1beta/openai', mode: 'chat', model: 'gemini-2.5-flash', secret: '${GEMINI_API_KEY}', builtin: true },
  { id: 'omnirouter', name: 'OmniRouter (OpenAI-compatible)', url: ENV.OMNIROUTER_BASE_URL || 'https://api.omnirouter.ai/v1', mode: 'chat', model: 'auto', secret: '${OMNIROUTER_API_KEY}', builtin: true },
  { id: 'omnirouter-mcp', name: 'OmniRouter MCP', url: ENV.OMNIROUTER_MCP_URL || '', mode: 'mcp', model: '', secret: '${OMNIROUTER_API_KEY}', builtin: true },
  { id: 'hermes', name: 'Hermes / custom OpenAI-compatible', url: '', mode: 'auto', model: '', secret: '${CUSTOM_PROVIDER_API_KEY}', builtin: true }
];
async function getProviders() { const p = await db.get('config', 'providers'); return p || { active: 'gemini', list: DEFAULT_PROVIDERS }; }

function detectMode(p) {
  if (p.mode && p.mode !== 'auto') return p.mode;
  if (/anthropic\.com/.test(p.url)) return 'anthropic';
  if (/\/mcp\/?$/.test(p.url)) return 'mcp';
  return 'chat';
}
async function aiComplete(p, prompt, system) {
  const key = resolveSecret(p.secret); const mode = detectMode(p); const base = String(p.url || '').replace(/\/+$/, '');
  if (!base) throw new Error('Provider has no endpoint URL');
  const t0 = Date.now(); let r, j, text = '';
  if (mode === 'anthropic') {
    r = await outFetch(base + '/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: p.model, max_tokens: 800, system: system || undefined, messages: [{ role: 'user', content: prompt }] }) });
    j = await r.json(); text = (j.content || []).map(c => c.text || '').join('');
  } else if (mode === 'responses') {
    r = await outFetch(base + '/responses', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify({ model: p.model, input: (system ? system + '\n\n' : '') + prompt }) });
    j = await r.json(); text = j.output_text || ((j.output || []).flatMap(o => o.content || []).map(c => c.text || '').join(''));
  } else if (mode === 'mcp') {
    throw new Error('MCP endpoints expose tools, not completions — use "Run MCP tool"');
  } else {
    r = await outFetch(base + '/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify({ model: p.model, messages: (system ? [{ role: 'system', content: system }] : []).concat([{ role: 'user', content: prompt }]), max_tokens: 800 }) });
    j = await r.json(); text = j.choices && j.choices[0] && j.choices[0].message ? j.choices[0].message.content : '';
  }
  if (!r.ok) throw new Error('Provider HTTP ' + r.status + ': ' + clean(JSON.stringify(j), 300));
  return { text, ms: Date.now() - t0 };
}
async function mcpCall(p, method, params) {
  const key = resolveSecret(p.secret);
  const hdr = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
  if (key) hdr.authorization = 'Bearer ' + key;
  const init = await outFetch(p.url, { method: 'POST', headers: hdr, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'ta-arena', version: '1.0' } } }) });
  const sid = init.headers.get('mcp-session-id'); if (sid) hdr['mcp-session-id'] = sid;
  await init.text();
  await outFetch(p.url, { method: 'POST', headers: hdr, body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) }).then(r => r.text()).catch(() => {});
  const r = await outFetch(p.url, { method: 'POST', headers: hdr, body: JSON.stringify({ jsonrpc: '2.0', id: 2, method, params: params || {} }) });
  const raw = await r.text();
  const dataLine = raw.split('\n').filter(l => l.startsWith('data:')).pop();
  return JSON.parse(dataLine ? dataLine.slice(5) : raw);
}

// ---------------- Cashfree ----------------
function cfHeaders() { return { 'x-client-id': ENV.CASHFREE_APP_ID || '', 'x-client-secret': ENV.CASHFREE_SECRET_KEY || '', 'x-api-version': '2023-08-01', 'content-type': 'application/json' }; }
async function cfVerifyOrder(orderId, dk) {
  const ord = await db.get('orders', orderId);
  if (!ord) return { ok: false, error: 'Unknown order' };
  if (ord.dk && dk !== ord.dk) return { ok: true, paid: false, status: 'OTHER_DEVICE' };
  if (ord.status === 'PAID' && ord.grant) return { ok: true, paid: true, until: ord.grant.until, token: ord.grant.token, days: ord.days };
  const r = await fetch(`${CF_BASE}/orders/${encodeURIComponent(orderId)}`, { headers: cfHeaders() });
  const j = await r.json();
  if (j.order_status === 'PAID' && Number(j.order_amount) === Number(ord.amount)) return markPaid(ord, 'cashfree');
  return { ok: true, paid: false, status: j.order_status || 'UNKNOWN' };
}
async function markPaid(ord, source) {
  if (ord.status === 'PAID' && ord.grant) return { ok: true, paid: true, until: ord.grant.until, token: ord.grant.token, days: ord.days }; // idempotent
  ord.status = 'PAID'; ord.paidAt = Date.now();
  ord.grant = await grantPass(ord.phone, ord.days, source, ord.id, ord.dk);
  await db.put('orders', ord.id, ord);
  const st = (await db.get('stats', 'all')) || {}; st.paid = (st.paid || 0) + 1; st.revenue = (st.revenue || 0) + ord.amount; await db.put('stats', 'all', st);
  return { ok: true, paid: true, until: ord.grant.until, token: ord.grant.token, days: ord.days };
}

const PUBLIC_SETTINGS = ['heroTitle', 'accent', 'adsOn', 'adHtml', 'waGroup', 'cfFormUrl', 'customHtml', 'customCss', 'customJs', 'freeCount', 'upiId', 'grievanceEmail', 'grievanceName', 'notice'];

// ---------------- handler ----------------
exports.handler = async (ev) => {
  const path = (ev.path || '').replace(/^\/\.netlify\/functions\/api/, '').replace(/^\/api/, '').replace(/^\/+|\/+$/g, '');
  const method = ev.httpMethod;
  const q = ev.queryStringParameters || {};
  const rawBody = ev.isBase64Encoded ? Buffer.from(ev.body || '', 'base64').toString() : (ev.body || '');
  let body = {}; if (rawBody && path !== 'webhook/cashfree') { try { body = JSON.parse(rawBody); } catch (e) { return res(400, { error: 'Bad JSON' }); } }
  const admin = isAdmin(ev);
  try {
    // ---- health ----
    if (path === 'health') return res(200, { ok: true, db: useSB ? 'supabase' : 'memory (NOT persistent)', cashfree: !!ENV.CASHFREE_APP_ID, env: ENV.CASHFREE_ENV || 'sandbox', price: PRICE });

    // ---- admin login ----
    if (path === 'login' && method === 'POST') {
      if (limited('login:' + ip(ev), 8, 15 * 60e3)) return res(429, { error: 'Too many attempts, wait 15 min' });
      if (!ENV.ADMIN_USER || !ENV.ADMIN_PASSWORD) return res(503, { error: 'ADMIN_USER / ADMIN_PASSWORD not set on server' });
      const okU = safeEq(String(body.user || '').toLowerCase(), ENV.ADMIN_USER.toLowerCase()), okP = safeEq(String(body.pass || ''), ENV.ADMIN_PASSWORD);
      if (!(okU && okP)) return res(401, { error: 'Invalid credentials' });
      return res(200, { token: sign({ role: 'admin', exp: Date.now() + 12 * 3600e3 }) });
    }

    // ---- settings ----
    if (path === 'settings' && method === 'GET') {
      const s = (await db.get('config', 'settings')) || {}; const out = {};
      (admin ? Object.keys(s) : PUBLIC_SETTINGS).forEach(k => { if (s[k] !== undefined) out[k] = s[k]; });
      out.price = PRICE; return res(200, out);
    }
    if (path === 'settings' && method === 'POST') {
      if (!admin) return res(401, { error: 'Admin only' });
      const s = (await db.get('config', 'settings')) || {};
      PUBLIC_SETTINGS.forEach(k => { if (body[k] !== undefined) s[k] = typeof body[k] === 'string' ? body[k].slice(0, 200000) : body[k]; });
      s.updatedAt = Date.now(); await db.put('config', 'settings', s); return res(200, { ok: true, settings: s });
    }

    // ---- posts (Blogger-style CMS) ----
    if (path === 'posts' && method === 'GET') {
      const all = (await db.list('posts', 500)).sort((a, b) => (b.updated || 0) - (a.updated || 0));
      return res(200, admin && q.all ? all : all.filter(p => p.status === 'published'));
    }
    if (path === 'posts' && method === 'POST') {
      if (!admin) return res(401, { error: 'Admin only' });
      if (body.delete) { await db.del('posts', clean(body.id, 64)); return res(200, { ok: true }); }
      const id = clean(body.id, 64) || rid(6);
      const post = { id, title: clean(body.title, 200), mode: ['html', 'markdown', 'code'].includes(body.mode) ? body.mode : 'html', body: String(body.body || '').slice(0, 200000), media: clean(body.media, 500), status: body.status === 'published' ? 'published' : 'draft', updated: Date.now() };
      await db.put('posts', id, post); return res(200, { ok: true, post });
    }

    // ---- analytics ----
    if (path === 'hit' && method === 'POST') {
      if (limited('hit:' + ip(ev), 120, 60e3)) return res(429, { error: 'slow down' });
      const st = (await db.get('stats', 'all')) || {}; const d = today();
      st.total = (st.total || 0) + (body.view ? 1 : 0);
      st.days = st.days || {}; st.days[d] = (st.days[d] || 0) + (body.view ? 1 : 0);
      const ks = Object.keys(st.days).sort(); while (ks.length > 60) delete st.days[ks.shift()];
      await db.put('stats', 'all', st);
      const sid = clean(body.sid, 40); if (sid) await db.put('online', sid, { sid, at: Date.now(), path: clean(body.path, 60) });
      return res(200, { ok: true });
    }
    if (path === 'stats' && method === 'GET') {
      if (!admin) return res(401, { error: 'Admin only' });
      const st = (await db.get('stats', 'all')) || {}; const on = (await db.list('online', 2000)).filter(o => Date.now() - o.at < 120e3);
      return res(200, { total: st.total || 0, today: (st.days || {})[today()] || 0, days: st.days || {}, logins: st.logins || 0, paid: st.paid || 0, revenue: st.revenue || 0, online: on.length, pages: on.reduce((m, o) => (m[o.path] = (m[o.path] || 0) + 1, m), {}) });
    }

    // ---- visitors (DPDP: consent required, admin-only read, erasure supported) ----
    if (path === 'visitor' && method === 'POST') {
      if (body.consent !== true) return res(400, { error: 'Consent is required (DPDP Act, 2023)' });
      if (!isPhone(body.phone)) return res(400, { error: 'Enter a valid 10-digit Indian mobile' });
      if (limited('vis:' + ip(ev), 20, 3600e3)) return res(429, { error: 'Too many requests' });
      const vid = clean(body.vid, 40) || rid(10);
      await db.put('visitors', vid, { vid, name: clean(body.name, 80), phone: body.phone, address: clean(body.address, 300), consentAt: Date.now(), purpose: 'login, pass delivery, support', at: Date.now() });
      const st = (await db.get('stats', 'all')) || {}; st.logins = (st.logins || 0) + 1; await db.put('stats', 'all', st);
      return res(200, { ok: true, vid });
    }
    if (path === 'visitor/delete' && method === 'POST') { await db.del('visitors', clean(body.vid, 40)); return res(200, { ok: true }); }
    if (path === 'visitors' && method === 'GET') {
      if (!admin) return res(401, { error: 'Admin only' });
      if (q.delete) { await db.del('visitors', clean(q.delete, 40)); return res(200, { ok: true }); }
      return res(200, (await db.list('visitors', 2000)).sort((a, b) => b.at - a.at));
    }

    // ---- Cashfree: create order (amount computed on server) ----
    if (path === 'pay/create' && method === 'POST') {
      if (!ENV.CASHFREE_APP_ID || !ENV.CASHFREE_SECRET_KEY) return res(503, { error: 'Payment gateway not configured — use UTR/WhatsApp fallback' });
      if (!isPhone(body.phone)) return res(400, { error: 'Valid 10-digit mobile required' });
      if (!isDk(body.dk)) return res(400, { error: 'Device key missing — reload the page' });
      const days = Math.min(MAX_DAYS, Math.max(1, parseInt(body.days, 10) || 1));
      const amount = days * PRICE; const id = 'TA' + Date.now().toString(36) + rid(6);
      const site = (ENV.SITE_URL || ENV.URL || '').replace(/\/$/, '');
      const r = await fetch(CF_BASE + '/orders', { method: 'POST', headers: cfHeaders(), body: JSON.stringify({ order_id: id, order_amount: amount, order_currency: 'INR', customer_details: { customer_id: 'u' + body.phone, customer_phone: body.phone, customer_email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(body.email || '') ? body.email : undefined }, order_meta: { return_url: site + '/?order_id={order_id}', notify_url: site + '/api/webhook/cashfree' }, order_note: days + ' day pass' }) });
      const j = await r.json();
      if (!r.ok || !j.payment_session_id) return res(502, { error: 'Cashfree: ' + clean(j.message || JSON.stringify(j), 200) });
      await db.put('orders', id, { id, phone: body.phone, dk: body.dk, days, amount, status: 'CREATED', at: Date.now() });
      return res(200, { order_id: id, payment_session_id: j.payment_session_id, mode: ENV.CASHFREE_ENV === 'production' ? 'production' : 'sandbox', amount, days });
    }
    if (path === 'pay/verify' && method === 'GET') {
      if (limited('pv:' + ip(ev), 60, 60e3)) return res(429, { error: 'slow down' });
      return res(200, await cfVerifyOrder(clean(q.order_id, 64), q.dk));
    }
    // ---- auto-sync: anything that has unlocked this phone (webhook, admin approval, Hermes push) ----
    if (path === 'pay/sync' && method === 'GET') {
      if (!isPhone(q.phone)) return res(400, { error: 'phone' });
      if (!isDk(q.dk)) return res(400, { error: 'device key' });
      if (limited('ps:' + ip(ev), 60, 60e3)) return res(429, { error: 'slow down' });
      const p = await db.get('passes', q.phone);
      if (p && p.until > Date.now()) {
        p.devices = p.devices || [];
        if (!p.devices.length) { p.devices.push(q.dk); await db.put('passes', q.phone, p); } // first claim of an unbound (Hermes) pass
        if (p.devices.indexOf(q.dk) < 0) return res(200, { paid: false, otherDevice: true, message: 'This pass belongs to the device that paid.' });
        return res(200, { paid: true, until: p.until, token: sign({ role: 'vip', phone: q.phone, exp: p.until }) });
      }
      // also re-check any CREATED Cashfree orders for this phone (covers missed webhooks)
      if (ENV.CASHFREE_APP_ID) {
        const mine = (await db.list('orders', 2000)).filter(o => o.phone === q.phone && o.dk === q.dk && o.status === 'CREATED' && Date.now() - o.at < 6 * 3600e3).slice(-3);
        for (const o of mine) { const v = await cfVerifyOrder(o.id, q.dk); if (v.paid) return res(200, v); }
      }
      return res(200, { paid: false });
    }
    // ---- Cashfree webhook: HMAC over timestamp + RAW body ----
    if (path === 'webhook/cashfree' && method === 'POST') {
      const ts = ev.headers['x-webhook-timestamp'] || '', sig = ev.headers['x-webhook-signature'] || '';
      const exp = crypto.createHmac('sha256', ENV.CASHFREE_SECRET_KEY || '').update(ts + rawBody).digest('base64');
      if (!ENV.CASHFREE_SECRET_KEY || !safeEq(sig, exp)) return res(401, { error: 'bad signature' });
      let j; try { j = JSON.parse(rawBody); } catch (e) { return res(400, { error: 'bad json' }); }
      const orderId = j && j.data && j.data.order && j.data.order.order_id;
      if (orderId) { const ord = await db.get('orders', orderId); if (ord && j.data.payment && j.data.payment.payment_status === 'SUCCESS' && Number(j.data.order.order_amount) === Number(ord.amount)) await markPaid(ord, 'webhook'); }
      return res(200, { ok: true });
    }
    // ---- Hermes: your own endpoint/automation pushes "phone paid N rupees" with shared secret ----
    if (path === 'hermes/push' && method === 'POST') {
      const k = ev.headers['x-hermes-secret'] || '';
      if (!ENV.HERMES_SECRET || !safeEq(k, ENV.HERMES_SECRET)) return res(401, { error: 'bad secret' });
      if (!isPhone(body.phone)) return res(400, { error: 'phone' });
      const amt = Number(body.amount) || 0; const days = Math.min(MAX_DAYS, Math.floor(amt / PRICE));
      if (days < 1) return res(400, { error: 'amount below one day' });
      const ref = clean(body.ref || body.utr, 64);
      if (ref && await db.get('refs', ref)) return res(200, { ok: true, duplicate: true });
      if (ref) await db.put('refs', ref, { ref, at: Date.now() });
      return res(200, Object.assign({ ok: true }, await grantPass(body.phone, days, 'hermes', ref)));
    }

    // ---- manual fallback: UTR claim ----
    if (path === 'claim' && method === 'POST') {
      if (!isPhone(body.phone)) return res(400, { error: 'Valid mobile required' });
      const utr = String(body.utr || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!/^[A-Z0-9]{6,22}$/.test(utr)) return res(400, { error: 'Enter UTR / Reference ID (6–22 letters/digits)' });
      if (limited('cl:' + ip(ev), 10, 3600e3)) return res(429, { error: 'Too many claims' });
      if (await db.get('claims', utr)) return res(409, { error: 'This UTR was already submitted' });
      const amount = Math.max(0, Number(body.amount) || 0);
      await db.put('claims', utr, { utr, phone: body.phone, dk: isDk(body.dk) ? body.dk : '', name: clean(body.name, 80), amount, days: Math.floor(amount / PRICE), status: 'PENDING', at: Date.now() });
      return res(200, { ok: true, message: 'Submitted. Your pass unlocks automatically once admin verifies (this page keeps checking).' });
    }
    if (path === 'claims' && method === 'GET') { if (!admin) return res(401, { error: 'Admin only' }); return res(200, (await db.list('claims', 2000)).sort((a, b) => b.at - a.at)); }
    if (path === 'claim/decide' && method === 'POST') {
      if (!admin) return res(401, { error: 'Admin only' });
      const c = await db.get('claims', clean(body.utr, 30)); if (!c) return res(404, { error: 'not found' });
      if (c.status !== 'PENDING') return res(200, { ok: true, claim: c });
      if (body.approve) { const days = Math.min(MAX_DAYS, Math.max(1, parseInt(body.days, 10) || c.days || 1)); c.grant = await grantPass(c.phone, days, 'utr', c.utr, c.dk); c.days = days; c.status = 'APPROVED'; }
      else c.status = 'REJECTED';
      c.decidedAt = Date.now(); await db.put('claims', c.utr, c); return res(200, { ok: true, claim: c });
    }
    // ---- VIP codes ----
    if (path === 'vip/create' && method === 'POST') {
      if (!admin) return res(401, { error: 'Admin only' });
      const code = (clean(body.code, 16) || rid(3)).toUpperCase(); const days = Math.min(MAX_DAYS, Math.max(1, parseInt(body.days, 10) || 1));
      await db.put('vip', code, { code, days, uses: Math.max(1, parseInt(body.uses, 10) || 1), used: [], at: Date.now() });
      return res(200, { ok: true, code, days });
    }
    if (path === 'vip/redeem' && method === 'POST') {
      if (limited('vr:' + ip(ev), 10, 3600e3)) return res(429, { error: 'Too many tries' });
      if (!isPhone(body.phone)) return res(400, { error: 'Valid mobile required' });
      if (!isDk(body.dk)) return res(400, { error: 'Device key missing — reload the page' });
      const v = await db.get('vip', String(body.code || '').toUpperCase().trim());
      if (!v || v.used.length >= v.uses) return res(400, { error: 'Invalid or used code' });
      if (v.used.indexOf(body.phone) >= 0) return res(400, { error: 'Already redeemed on this number' });
      v.used.push(body.phone); await db.put('vip', v.code, v);
      return res(200, Object.assign({ ok: true, days: v.days }, await grantPass(body.phone, v.days, 'vip', v.code, body.dk)));
    }

    // ---- Providers & custom endpoints (admin) ----
    if (path === 'providers' && method === 'GET') {
      if (!admin) return res(401, { error: 'Admin only' });
      const p = await getProviders();
      return res(200, { active: p.active, list: p.list.map(x => Object.assign({}, x, { secretSet: !!resolveSecret(x.secret) })) });
    }
    if (path === 'providers' && method === 'POST') {
      if (!admin) return res(401, { error: 'Admin only' });
      const p = await getProviders();
      if (body.use) { if (!p.list.find(x => x.id === body.use)) return res(404, { error: 'no such provider' }); p.active = body.use; }
      else if (body.delete) { p.list = p.list.filter(x => x.id !== body.delete); if (p.active === body.delete) p.active = (p.list[0] || {}).id; }
      else {
        const it = { id: clean(body.id, 40).replace(/[^a-z0-9_-]/gi, '') || rid(4), name: clean(body.name, 80), url: clean(body.url, 400), mode: ['auto', 'chat', 'responses', 'anthropic', 'mcp'].includes(body.mode) ? body.mode : 'auto', model: clean(body.model, 120), context: clean(body.context, 2000), secret: clean(body.secret, 80) };
        if (it.secret && !/^\$\{[A-Z0-9_]{2,64}\}$/.test(it.secret)) return res(400, { error: 'Secret must be a reference like ${OMNIROUTER_API_KEY} — never paste raw keys' });
        if (it.url) { try { await safeUrl(it.url); } catch (e) { return res(400, { error: e.message }); } }
        const i = p.list.findIndex(x => x.id === it.id); if (i >= 0) p.list[i] = it; else p.list.push(it);
      }
      await db.put('config', 'providers', p); return res(200, { ok: true });
    }
    if (path === 'providers/test' && method === 'POST') {
      if (!admin) return res(401, { error: 'Admin only' });
      const p = (await getProviders()).list.find(x => x.id === body.id); if (!p) return res(404, { error: 'not found' });
      if (detectMode(p) === 'mcp') { const t0 = Date.now(); const j = await mcpCall(p, 'tools/list'); return res(200, { ok: true, ms: Date.now() - t0, reply: 'MCP ok — ' + ((j.result && j.result.tools) || []).length + ' tools' }); }
      const out = await aiComplete(p, 'Reply with the single word: pong'); return res(200, { ok: true, ms: out.ms, reply: clean(out.text, 200) });
    }
    if (path === 'providers/discover' && method === 'POST') {
      if (!admin) return res(401, { error: 'Admin only' });
      const p = (await getProviders()).list.find(x => x.id === body.id); if (!p) return res(404, { error: 'not found' });
      if (detectMode(p) === 'mcp') { const j = await mcpCall(p, 'tools/list'); return res(200, { kind: 'tools', items: ((j.result && j.result.tools) || []).map(t => ({ name: t.name, description: clean(t.description, 200) })) }); }
      const r = await outFetch(p.url.replace(/\/+$/, '') + '/models', { headers: { authorization: 'Bearer ' + resolveSecret(p.secret) } });
      const j = await r.json(); return res(200, { kind: 'models', items: (j.data || j.models || []).map(m => ({ name: m.id || m.name })) });
    }
    if (path === 'mcp/call' && method === 'POST') {
      if (!admin) return res(401, { error: 'Admin only' });
      const p = (await getProviders()).list.find(x => x.id === body.id); if (!p) return res(404, { error: 'not found' });
      return res(200, await mcpCall(p, 'tools/call', { name: clean(body.tool, 100), arguments: body.args || {} }));
    }
    // ---- AI (admin always; visitors need a valid pass token) ----
    if (path === 'ai' && method === 'POST') {
      const vipTok = verify(String(body.passToken || ''));
      if (!admin && !(vipTok && vipTok.role === 'vip')) return res(401, { error: 'AI Tutor needs an active pass' });
      if (limited('ai:' + ip(ev), admin ? 60 : 15, 3600e3)) return res(429, { error: 'AI limit reached, try later' });
      const pr = await getProviders(); const p = pr.list.find(x => x.id === (admin && body.provider ? body.provider : pr.active));
      if (!p) return res(503, { error: 'No active AI provider' });
      const sys = 'You are a careful Indian law tutor for the Telecommunications Act, 2023. Answer only from the bare Act; cite section numbers; if unsure, say so. ' + (p.context || '');
      const out = await aiComplete(p, clean(body.prompt, 4000), sys); return res(200, { text: out.text, ms: out.ms, provider: p.name });
    }
    return res(404, { error: 'Unknown action: ' + path });
  } catch (e) {
    return res(500, { error: clean(e.message, 300) });
  }
};
