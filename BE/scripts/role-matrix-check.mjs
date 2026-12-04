import { randomUUID } from 'node:crypto';

const base = process.argv[2];
const password = process.argv[3] ?? process.env.NEXUS_DEMO_PASSWORD ?? 'NexusDemo!2026';
if (!base) { console.error('usage: node scripts/role-matrix-check.mjs <base-url> [demo-password]'); process.exit(2); }
const results = [];
const call = async (token, method, path, body, key) => {
  const r = await fetch(base + '/api/v1' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(key ? { 'Idempotency-Key': key } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, json };
};
const expect = (label, got, allowed) => { const ok = allowed.includes(got.status); results.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'}  ${label} -> ${got.status}${got.json?.code ? " " + got.json.code : ""}${got.status === 422 ? " " + got.json?.detail : ""}${ok ? '' : ' (expected ' + allowed.join('/') + ')'}`); return got; };
const login = async (who) => (await call(null, 'POST', '/auth/login', { email: who + '@nexus-demo.invalid', password })).json;
const T = {};
for (const who of ['buyer-a', 'buyer-b', 'seller-a', 'seller-b', 'support', 'admin']) T[who] = (await login(who)).token;
const me = {};
for (const who of Object.keys(T)) me[who] = (await call(T[who], 'GET', '/me')).json;
console.log('roles:', Object.entries(me).map(([k, v]) => `${k}=${v.role}`).join(' '));
results.push(Object.entries({ 'buyer-a': 'BUYER', 'buyer-b': 'BUYER', 'seller-a': 'SELLER', 'seller-b': 'SELLER', support: 'SUPPORT', admin: 'ADMIN' }).every(([k, v]) => me[k].role === v && !('roles' in me[k])));
console.log(`${results.at(-1) ? 'PASS' : 'FAIL'}  every fixture account reports exactly one role`);

const addr = (await call(T['buyer-a'], 'POST', '/me/addresses', { label: 'Probe', recipientName: 'Probe', recipientPhone: '0900000066', provinceCode: 'HCM', wardCode: 'HCM-001', streetLine: '1 Probe', makeDefault: true })).json;
const sellerAIds = new Set((await call(T['seller-a'], 'GET', '/seller/products')).json.map((p) => p.id));
const product = (await call(null, 'GET', '/products')).json.find((p) => sellerAIds.has(p.id) && p.available_quantity > 0 && Number(p.price_amount) < 2000000);
const quote = (await call(T['buyer-a'], 'POST', '/checkout/quote', { items: [{ productId: product.id, quantity: 1 }], addressId: addr.id })).json;
const order = (await call(T['buyer-a'], 'POST', '/checkout', { items: [{ productId: product.id, quantity: 1 }], addressId: addr.id, quoteReference: quote.quoteReference }, randomUUID())).json;
const topup = (await call(T['buyer-a'], 'POST', '/wallet/topups', { amount: '50000' }, randomUUID())).json;
const mine = (await call(T['seller-a'], 'GET', '/seller/products')).json.find((p) => ['NEW', 'USED'].includes(p.condition) && p.main_image_ref);
const auction = (await call(null, 'GET', '/auctions')).json.find((a) => a.status === 'ACTIVE');
const someUser = me['buyer-b'].id;

console.log('\n-- anonymous');
for (const [m, p] of [['GET', '/me'], ['GET', '/wallet'], ['GET', '/seller/products'], ['GET', '/operations/users'], ['POST', '/wallet/topups']]) expect(`anonymous ${m} ${p}`, await call(null, m, p, m === 'POST' ? { amount: '50000' } : undefined), [401]);
expect('anonymous may read the public catalog', await call(null, 'GET', '/products'), [200]);

console.log('\n-- BUYER (buyer-b)');
const b = T['buyer-b'];
expect('buyer GET /wallet', await call(b, 'GET', '/wallet'), [200]);
for (const [m, p, body] of [['POST', '/seller/products', {}], ['GET', '/seller/products'], ['POST', '/seller/auctions', {}], ['GET', '/operations/users'], ['GET', '/operations/refunds'], ['GET', '/admin/payables'], ['GET', '/operations/moderation/products'],
  ['PUT', `/users/${someUser}/role`, { role: 'ADMIN' }], ['POST', `/demo/wallet-topups/${topup.id}/events`, { outcome: 'SUCCEEDED' }], ['POST', '/me/seller-application', {}]]) expect(`buyer ${m} ${p}`, await call(b, m, p, body, m === 'POST' ? randomUUID() : undefined), [403]);

console.log('\n-- SELLER (seller-b)');
const s = T['seller-b'];
expect('seller GET /seller/products', await call(s, 'GET', '/seller/products'), [200]);
for (const [m, p, body] of [['GET', '/wallet'], ['POST', '/wallet/topups', { amount: '50000' }], ['POST', '/checkout/quote', { items: [], addressId: addr.id }], ['GET', '/me/cart'], ['POST', `/auctions/${auction?.id}/bids`, { amount: '99999999' }],
  ['GET', '/operations/orders'], ['GET', '/operations/users'], ['PUT', `/users/${someUser}/role`, { role: 'SUPPORT' }], ['GET', '/admin/payables'], ['POST', `/orders/${order.id}/payments`, { method: 'WALLET' }]]) expect(`seller ${m} ${p}`, await call(s, m, p, body, m === 'POST' ? randomUUID() : undefined), [403, 404]);

console.log('\n-- SUPPORT');
const sp = T.support;
expect('support GET /operations/moderation/products', await call(sp, 'GET', '/operations/moderation/products?status=PENDING'), [200]);
for (const [m, p, body] of [['GET', '/wallet'], ['POST', '/wallet/topups', { amount: '50000' }], ['GET', '/me/cart'], ['POST', '/seller/products', {}], ['PUT', `/users/${someUser}/role`, { role: 'ADMIN' }], ['GET', '/admin/payables'], ['POST', `/orders/${order.id}/payments`, { method: 'WALLET' }]]) expect(`support ${m} ${p}`, await call(sp, m, p, body, m === 'POST' ? randomUUID() : undefined), [403, 404]);

console.log('\n-- ADMIN');
const a = T.admin;
expect('admin GET /operations/users', await call(a, 'GET', '/operations/users'), [200]);
for (const [m, p, body] of [['GET', '/wallet'], ['POST', '/wallet/topups', { amount: '50000' }], ['POST', '/checkout/quote', { items: [], addressId: addr.id }]]) expect(`admin ${m} ${p}`, await call(a, m, p, body, m === 'POST' ? randomUUID() : undefined), [403, 404]);
console.log('(ADMIN holds the full permission set of the baseline, including PRODUCT.CREATE/UPDATE and AUCTION.CREATE: see docs/db/permission-matrix.md)');
expect('admin cannot change their own role', await call(a, 'PUT', `/users/${me.admin.id}/role`, { role: 'BUYER' }), [409]);
expect('nobody can be handed the SELLER role by an admin', await call(a, 'PUT', `/users/${someUser}/role`, { role: 'SELLER' }), [409]);

console.log('\n-- ownership (the right role, someone else\'s data)');
expect('buyer-b reads buyer-a\'s order', await call(T['buyer-b'], 'GET', `/orders/${order.id}`), [403, 404]);
expect('buyer-b pays buyer-a\'s order', await call(T['buyer-b'], 'POST', `/orders/${order.id}/payments`, { method: 'WALLET' }, randomUUID()), [403, 404]);
expect('buyer-b reads buyer-a\'s top-up', await call(T['buyer-b'], 'GET', `/wallet/topups/${topup.id}`), [403, 404]);
expect('buyer-b resumes buyer-a\'s top-up', await call(T['buyer-b'], 'POST', `/wallet/topups/${topup.id}/resume`), [403, 404]);
expect('seller-b edits seller-a\'s product (a complete, valid body, so only ownership can refuse it)', await call(T['seller-b'], 'PATCH', `/seller/products/${mine.id}`,
  { categoryId: mine.category_id, title: mine.title + ' x', description: mine.description, condition: mine.condition, price: mine.price_amount, image: mine.main_image_ref, status: mine.status, version: mine.version }), [403, 404]);
expect('seller-b prepares an order of seller-a (or any foreign order)', await call(T['seller-b'], 'POST', `/seller/orders/${order.id}/prepare`), [403, 404]);
expect('buyer-a (the owner) can read their own order and top-up', await call(T['buyer-a'], 'GET', `/orders/${order.id}`), [200]);
expect('buyer-a\'s own top-up is readable', await call(T['buyer-a'], 'GET', `/wallet/topups/${topup.id}`), [200]);

const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} role-matrix ${failed ? 'FAIL' : 'PASS'}`);
process.exit(failed ? 1 : 0);
