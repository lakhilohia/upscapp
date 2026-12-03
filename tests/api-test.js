// Mock-event smoke test for netlify/functions/api.js (no network except mocked fetch)
process.env.ADMIN_USER = 'lakhilohia'; process.env.ADMIN_PASSWORD = 'Test#Pass1'; process.env.TOKEN_SECRET = 'x'.repeat(32);
process.env.CASHFREE_APP_ID = 'app'; process.env.CASHFREE_SECRET_KEY = 'sek'; process.env.HERMES_SECRET = 'hs'; process.env.SITE_URL = 'https://site.example';
const crypto = require('crypto'); const assert = require('assert');
let cfOrder = { order_status: 'ACTIVE', order_amount: 9 };
global.fetch = async (url, o) => {
  if (/\/orders$/.test(url)) { const b = JSON.parse(o.body); assert.strictEqual(o.headers['x-api-version'], '2023-08-01'); return { ok: true, status: 200, json: async () => ({ payment_session_id: 'sess_' + b.order_id, order_amount: b.order_amount }) }; }
  if (/\/orders\//.test(url)) return { ok: true, status: 200, json: async () => cfOrder };
  throw new Error('unexpected fetch ' + url);
};
const { handler } = require('../netlify/functions/api.js');
const call = (method, path, body, headers, q) => handler({ httpMethod: method, path: '/api/' + path, body: body == null ? '' : (typeof body === 'string' ? body : JSON.stringify(body)), headers: Object.assign({ 'x-nf-client-connection-ip': '1.2.3.' + Math.floor(Math.random() * 250) }, headers || {}), queryStringParameters: q || {} }).then(r => ({ code: r.statusCode, j: JSON.parse(r.body) }));
(async () => {
  let r;
  r = await call('POST', 'login', { user: 'LAKHILOHIA', pass: 'wrong' }); assert.strictEqual(r.code, 401);
  r = await call('POST', 'login', { user: 'LAKHILOHIA', pass: 'Test#Pass1' }); assert.strictEqual(r.code, 200); const A = { authorization: 'Bearer ' + r.j.token };
  r = await call('GET', 'visitors'); assert.strictEqual(r.code, 401, 'visitors admin-only');
  r = await call('GET', 'visitors', null, { authorization: 'Bearer forged.sig' }); assert.strictEqual(r.code, 401, 'forged token');
  r = await call('POST', 'visitor', { name: 'A', phone: '9876543210', address: 'Nagaon' }); assert.strictEqual(r.code, 400, 'consent required');
  r = await call('POST', 'visitor', { name: 'A', phone: '12345', consent: true }); assert.strictEqual(r.code, 400, 'phone validated');
  r = await call('POST', 'visitor', { name: 'A<script>', phone: '9876543210', address: 'Nagaon', consent: true }); assert.strictEqual(r.code, 200); const vid = r.j.vid;
  r = await call('GET', 'visitors', null, A); assert.strictEqual(r.j.length, 1);
  r = await call('POST', 'hit', { sid: 's1', view: true, path: 'home' }); r = await call('GET', 'stats', null, A); assert.strictEqual(r.j.total, 1); assert.strictEqual(r.j.online, 1); assert.strictEqual(r.j.logins, 1);
  // settings: public cannot write, public read hides nothing secret
  r = await call('POST', 'settings', { heroTitle: 'x' }); assert.strictEqual(r.code, 401);
  r = await call('POST', 'settings', { heroTitle: 'Hello', adsOn: true, waGroup: 'https://chat.whatsapp.com/x' }, A); assert.strictEqual(r.code, 200);
  r = await call('GET', 'settings'); assert.strictEqual(r.j.heroTitle, 'Hello'); assert.strictEqual(r.j.price, 1);
  // posts: draft hidden from public
  await call('POST', 'posts', { title: 'D', body: 'x', status: 'draft' }, A); await call('POST', 'posts', { title: 'P', body: '**y**', mode: 'markdown', status: 'published' }, A);
  r = await call('GET', 'posts'); assert.deepStrictEqual(r.j.map(p => p.title), ['P']);
  // Cashfree: amount from server (days * price), client amount ignored
  r = await call('POST', 'pay/create', { phone: '9876543210', days: 9, amount: 0.01, dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.code, 200); assert.strictEqual(r.j.amount, 9); const oid = r.j.order_id;
  r = await call('GET', 'pay/verify', null, {}, { order_id: oid, dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.j.paid, false);
  cfOrder = { order_status: 'PAID', order_amount: 1 }; r = await call('GET', 'pay/verify', null, {}, { order_id: oid, dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.j.paid, false, 'amount tamper rejected');
  cfOrder = { order_status: 'PAID', order_amount: 9 }; r = await call('GET', 'pay/verify', null, {}, { order_id: oid, dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.j.paid, true); assert.ok(r.j.until - Date.now() > 8.9 * 86400e3, '9 days granted');
  r = await call('GET', 'pay/verify', null, {}, { order_id: oid, dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.j.paid, true, 'idempotent');
  r = await call('GET', 'pay/sync', null, {}, { phone: '9876543210', dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.j.paid, true, 'auto-sync on paying device');
  r = await call('GET', 'pay/sync', null, {}, { phone: '9876543210', dk: 'ffffffffffffffffffffffff' }); assert.strictEqual(r.j.paid, false, 'other device with same phone gets nothing'); assert.ok(!r.j.token);
  r = await call('GET', 'pay/sync', null, {}, { phone: '9876543210' }); assert.strictEqual(r.code, 400, 'device key required');
  r = await call('GET', 'pay/verify', null, {}, { order_id: oid, dk: 'ffffffffffffffffffffffff' }); assert.strictEqual(r.j.paid, false, 'verify from other device gives no token');
  r = await call('GET', 'settings'); assert.ok(!('trialHours' in (r.j.settings || r.j)) && !('autoApproveReturn' in (r.j.settings || r.j)), 'no trial settings exposed');
  // webhook signature
  const body = JSON.stringify({ data: { order: { order_id: 'nope', order_amount: 1 }, payment: { payment_status: 'SUCCESS' } } });
  r = await call('POST', 'webhook/cashfree', body, { 'x-webhook-timestamp': '1', 'x-webhook-signature': 'bad' }); assert.strictEqual(r.code, 401, 'bad webhook sig');
  const sig = crypto.createHmac('sha256', 'sek').update('1' + body).digest('base64');
  r = await call('POST', 'webhook/cashfree', body, { 'x-webhook-timestamp': '1', 'x-webhook-signature': sig }); assert.strictEqual(r.code, 200, 'good webhook sig');
  // Hermes push
  r = await call('POST', 'hermes/push', { phone: '9000000001', amount: 3 }, { 'x-hermes-secret': 'bad' }); assert.strictEqual(r.code, 401);
  r = await call('POST', 'hermes/push', { phone: '9000000001', amount: 3, ref: 'R1' }, { 'x-hermes-secret': 'hs' }); assert.strictEqual(r.code, 200); assert.ok(r.j.until - Date.now() > 2.9 * 86400e3);
  r = await call('POST', 'hermes/push', { phone: '9000000001', amount: 3, ref: 'R1' }, { 'x-hermes-secret': 'hs' }); assert.strictEqual(r.j.duplicate, true, 'dedupe ref');
  // UTR claim -> approve -> sync unlock
  r = await call('POST', 'claim', { phone: '9111111111', utr: '123456789012', amount: 2, dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.code, 200);
  r = await call('POST', 'claim', { phone: '9111111111', utr: '123456789012', amount: 2, dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.code, 409, 'dup UTR');
  r = await call('GET', 'pay/sync', null, {}, { phone: '9111111111', dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.j.paid, false);
  r = await call('POST', 'claim/decide', { utr: '123456789012', approve: true, days: 2 }); assert.strictEqual(r.code, 401);
  r = await call('POST', 'claim/decide', { utr: '123456789012', approve: true, days: 2 }, A); assert.strictEqual(r.j.claim.status, 'APPROVED');
  r = await call('GET', 'pay/sync', null, {}, { phone: '9111111111', dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.j.paid, true, 'approved claim auto-syncs');
  r = await call('GET', 'pay/sync', null, {}, { phone: '9111111111', dk: 'ffffffffffffffffffffffff' }); assert.strictEqual(r.j.paid, false, 'UTR pass bound to claiming device');
  // VIP
  r = await call('POST', 'vip/create', { days: 5, uses: 1 }, A); const code = r.j.code;
  r = await call('POST', 'vip/redeem', { phone: '9222222222', code, dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.code, 200);
  r = await call('POST', 'vip/redeem', { phone: '9333333333', code, dk: 'a1b2c3d4e5f6a7b8c9d0e1f2' }); assert.strictEqual(r.code, 400, 'single use');
  // providers: raw key rejected, SSRF blocked
  r = await call('POST', 'providers', { name: 'x', url: 'https://example.com/v1', secret: 'sk-raw' }, A); assert.strictEqual(r.code, 400);
  r = await call('POST', 'providers', { name: 'x', url: 'http://example.com/v1', secret: '${X_KEY}' }, A); assert.strictEqual(r.code, 400, 'https only');
  r = await call('POST', 'providers', { name: 'x', url: 'https://127.0.0.1/v1', secret: '${X_KEY}' }, A); assert.strictEqual(r.code, 400, 'private ip');
  r = await call('POST', 'providers', { name: 'x', url: 'https://169.254.169.254/v1', secret: '${X_KEY}' }, A); assert.strictEqual(r.code, 400, 'metadata ip');
  r = await call('GET', 'providers'); assert.strictEqual(r.code, 401);
  r = await call('POST', 'ai', { prompt: 'hi' }); assert.strictEqual(r.code, 401, 'AI needs pass');
  // DPDP erasure
  r = await call('POST', 'visitor/delete', { vid }); r = await call('GET', 'visitors', null, A); assert.strictEqual(r.j.length, 0);
  console.log('ALL API TESTS PASSED');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
