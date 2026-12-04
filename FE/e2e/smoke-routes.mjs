import { apiCall, login, browser, page, open, shot, overflowX, Report, writeEvidence } from './lib.mjs';

const shots = process.argv.includes('--shots');
const report = new Report('smoke-routes');
const sessions = Object.fromEntries(await Promise.all(['buyer-a', 'seller-a', 'support', 'admin'].map(async (w) => [w, await login(w)])));
const products = await apiCall('/products');
const auctions = await apiCall('/auctions');
const buyerOrders = await apiCall('/orders', { token: sessions['buyer-a'].token });
const sellerProducts = await apiCall('/seller/products', { token: sessions['seller-a'].token }).catch(() => []);
const sellerAuctions = await apiCall('/seller/auctions', { token: sessions['seller-a'].token }).catch(() => []);
const order = buyerOrders[0]?.id;
const completed = buyerOrders.find((o) => o.status === 'COMPLETED')?.id;
const draft = sellerAuctions.find((a) => a.status === 'DRAFT')?.id;

const plan = {
  public: ['', 'catalog', 'catalog?q=leica', `products/${products[0].id}`, 'auctions', `auctions/${auctions[0].id}`, 'login', 'register', 'design-preview', 'design-preview/pub_001_immersive_homepage', 'design-preview/pub_001_mobile_homepage', 'no-such-page'],
  'buyer-a': ['cart', 'checkout', 'orders', ...(order ? [`orders/${order}`, `orders/${order}/pay`] : []), ...(completed ? [`orders/${completed}/invoice`] : []), 'auction-wins', 'profile', 'security', `auctions/${auctions[0].id}`],
  'seller-a': ['seller/products', 'seller/products/new', ...(sellerProducts[0] ? [`seller/products/${sellerProducts[0].id}/edit`] : []), 'seller/inventory', 'seller/inventory/adjust', 'seller/inventory/ledger', 'seller/pickup', 'seller/auctions', 'seller/auctions/new', ...(draft ? [`seller/auctions/${draft}/edit`] : []), 'seller/fulfillment', 'seller/shipments', 'seller/orders', 'admin/users'],
  support: ['operations', 'operations/orders', ...(order ? [`operations/orders/${order}`] : []), 'admin/audit'],
  admin: ['admin/users', 'admin/roles', 'admin/audit', 'operations'],
};
const results = [];
const b = await browser();
for (const [who, routes] of Object.entries(plan)) {
  for (const [vw, vh, tag] of [[1440, 1000, 'd'], [390, 844, 'm']]) {
    const p = await page(b, { width: vw, height: vh, session: who === 'public' ? undefined : sessions[who] });
    for (const r of routes) {
      p.errors.length = 0; p.apiFailures.length = 0;
      await open(p, r);
      const ox = await overflowX(p);
      const heading = await p.locator('h1').first().textContent({ timeout: 2000 }).catch(() => '');
      const denied = await p.getByText('Không có quyền truy cập trang này').count();
      const apiFailures = r === 'no-such-page' ? [] : [...p.apiFailures];
      results.push({ who, viewport: tag, route: r, heading: heading?.trim().slice(0, 80), errors: [...p.errors], apiFailures, overflowX: ox, denied: !!denied });
      report.ok(`${who} ${tag} #/${r}`, p.errors.length === 0 && apiFailures.length === 0 && ox <= 1, [heading?.trim().slice(0, 50), ...p.errors, ...apiFailures, ox > 1 ? 'overflowX=' + ox : '', denied ? 'denied' : ''].filter(Boolean).join(' | '));
      if (shots) await shot(p, `smoke/${who}-${tag}-${r.replace(/[^a-z0-9]+/gi, '_').slice(0, 60) || 'home'}`, false);
    }
    await p.context().close();
  }
}
await b.close();
writeEvidence('smoke-routes.json', { at: new Date().toISOString(), failed: report.failed, results });
console.log(`\n${report.checks.length - report.failed}/${report.checks.length} route checks PASS`);
process.exit(report.failed ? 1 : 0);
