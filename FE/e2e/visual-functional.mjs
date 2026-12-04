import { readFileSync } from 'node:fs';
import { apiCall, login, browser, page, open, shot, overflowX, Report, writeEvidence, ensureLiveAuction } from './lib.mjs';

const ONLY = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const map = readFileSync(new URL('../src/stitch/screenMap.ts', import.meta.url), 'utf8').split('\n')
  .map((l) => l.match(/^ {2}([a-z0-9_]+): \{ route: '([^']*)'.*functional: '(FUNCTIONAL|FUNCTIONAL_SUBSET|STATE_VARIANT|PREVIEW)'/)).filter(Boolean)
  .map(([, id, route, functional]) => ({ id, route, functional }))
  .filter((e) => !ONLY || ONLY.includes(e.id));
const R = new Report('visual-functional');
// The order screens need a buyer who already has a COMPLETED order; on a clean database that is the buyer business-audit used (NEXUS_E2E_BUYER=buyer-a).
const BUYER = process.env.NEXUS_E2E_BUYER ?? 'buyer-b';
const who = (route) => route.startsWith('seller/') ? 'seller-b' : route.startsWith('admin/') ? 'admin' : route.startsWith('operations') ? 'support' : ['', 'catalog', 'auctions', 'login', 'register'].includes(route) ? null : BUYER;
const sessions = Object.fromEntries(await Promise.all(['seller-b', 'admin', 'support', BUYER].map(async (w) => [w, await login(w)])));
const buyer = sessions[BUYER];
const orders = await apiCall('/orders', { token: buyer.token });
const completed = orders.find((o) => o.status === 'COMPLETED');
const active = await ensureLiveAuction(sessions['seller-b']);
const ended = (await apiCall('/auctions?status=WON').catch(() => [])).find?.((a) => a.status === 'WON');
const product = (await apiCall('/products?q=CER-001')).find((p) => p.sku_code === 'CER-001') ?? (await apiCall('/products'))[0];
for (const i of await apiCall('/me/cart', { token: buyer.token })) await apiCall('/me/cart/items/' + i.id, { method: 'DELETE', token: buyer.token });
await apiCall('/me/cart', { method: 'PUT', token: buyer.token, body: { productId: product.id, quantity: 1 } });
const fill = (route, id) => route.replace('orders/:id', 'orders/' + completed?.id).replace('products/:id', 'products/' + product.id)
  .replace('auctions/:id', 'auctions/' + (id.startsWith('auc_004') && ended ? ended.id : active?.id));
const b = await browser();
const rows = [];
for (const e of map) {
  const route = fill(e.route, e.id); const w = who(e.route);
  const mobile = /mobile/.test(e.id);
  const views = mobile ? [[390, 844, 'functional']] : [[1440, 1000, 'functional'], [768, 1024, 'tablet']];
  for (const [vw, vh, dir] of views) {
    const p = await page(b, { width: vw, height: vh, session: w ? sessions[w] : undefined });
    await open(p, route);
    const ox = await overflowX(p);
    await shot(p, `${dir}/${e.id}`, true);
    rows.push({ id: e.id, functional: e.functional, route, as: w ?? 'public', viewport: `${vw}x${vh}`, overflowX: ox, errors: p.errors, apiFailures: p.apiFailures });
    R.ok(`${dir} ${e.id} → #/${route}`, !p.errors.length && !p.apiFailures.length && ox <= 1, [...p.errors, ...p.apiFailures, ox > 1 ? 'overflowX=' + ox : ''].filter(Boolean).join(' | '));
    await p.context().close();
  }
}
await b.close();
for (const i of await apiCall('/me/cart', { token: buyer.token })) await apiCall('/me/cart/items/' + i.id, { method: 'DELETE', token: buyer.token });
if (!ONLY) writeEvidence('visual-functional.json', { at: new Date().toISOString(), rows });
console.log(`\n${R.checks.length - R.failed}/${R.checks.length} functional screenshots clean`);
process.exit(R.failed ? 1 : 0);
