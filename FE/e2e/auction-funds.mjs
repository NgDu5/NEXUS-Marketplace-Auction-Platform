import { createHmac } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { FE, PASSWORD, apiCall, login, browser, page, open, shot, Report, uuid, sleep, writeEvidence, createApprovedProduct } from './lib.mjs';

const R = new Report('auction-funds');
const run = uuid().slice(0, 6);
const WINDOW = Number(process.env.NEXUS_E2E_PAYMENT_WINDOW_SECONDS ?? 300);
const SIGNING_KEY = process.env.NEXUS_DEMO_SIGNING_KEY ?? '';
const RESTART = process.env.NEXUS_E2E_BE_RESTART ?? '';
const t0 = Date.now();
const stamp = () => `[+${Math.round((Date.now() - t0) / 1000)}s]`;
const log = (m) => console.log(stamp(), m);

const api = (path, o = {}) => apiCall(path, o);
const raw = async (path, { method = 'GET', body, token, key, headers: extra = {} } = {}) => {
  const headers = { Accept: 'application/json', ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(key ? { 'Idempotency-Key': key } : {}), ...extra };
  const r = await fetch(FE + '/api/v1' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let json = null; try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  return { status: r.status, json };
};
const until = async (fn, ms, step = 1500) => { const end = Date.now() + ms; let last; while (Date.now() < end) { last = await fn().catch(() => null); if (last) return last; await sleep(step); } return last; };
const sleepUntil = (iso, extraMs = 0) => sleep(Math.max(0, Date.parse(iso) - Date.now() + extraMs));

// The access token lives 15 minutes and this run lasts longer (payment windows): every session is logged in again every 9 minutes, in place.
const tracked = [];
const track = (session, email) => { tracked.push([session, email]); return session; };
setInterval(async () => {
  for (const [session, email] of tracked) {
    try { Object.assign(session, await api('/auth/login', { method: 'POST', body: { email, password: PASSWORD } })); } catch { /* the next tick tries again */ }
  }
}, 9 * 60 * 1000).unref();
const admin = track(await login('admin'), 'admin@nexus-demo.invalid');
const support = track(await login('support'), 'support@nexus-demo.invalid');
async function newBuyer(label) {
  const email = `e96-${run}-${label}@e2e.invalid`;
  await api('/auth/register', { method: 'POST', body: { email, password: PASSWORD, fullName: 'E2E ' + label, phone: '0900000031' } });
  const s = await api('/auth/login', { method: 'POST', body: { email, password: PASSWORD } });
  await api('/me/addresses', { method: 'POST', token: s.token, body: { label: 'Nhà ' + label, recipientName: 'Người nhận ' + label, recipientPhone: '0900000031', provinceCode: 'HCM', wardCode: 'HCM-001', streetLine: '12 Lê Lợi', makeDefault: true } });
  return track({ ...s, email }, email);
}
async function newSeller(label) {
  const email = `e96-${run}-${label}@e2e.invalid`;
  const application = { applicantType: 'INDIVIDUAL', shopName: 'Shop ' + label, identityNumber: '012345678901', contactName: 'E2E ' + label, contactPhone: '0900000032', pickupAddress: 'Kho E2E ' + label + ', Viet Nam', payoutBank: 'Demo Bank', payoutAccountName: 'FAKE E2E', payoutAccountNumber: '9704123456789012', documents: [{ kind: 'PAPER', data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==' }] };
  await api('/auth/register', { method: 'POST', body: { email, password: PASSWORD, fullName: 'E2E ' + label, phone: '0900000032', accountType: 'SELLER', application } });
  const s = await api('/auth/login', { method: 'POST', body: { email, password: PASSWORD } });
  const apps = await api('/me/seller-application', { token: s.token });
  await api(`/operations/seller-applications/${apps[0].id}/approve`, { method: 'POST', token: admin.token });
  return track({ ...s, email }, email);
}
const categories = await api('/categories');
const category = categories.find((c) => c.code === 'OTHER') ?? categories.find((c) => !c.attribute_schema?.length);
async function product(seller, label, saleMode, qty = 1, price = '120000') {
  const valuation = saleMode === 'AUCTION' ? { estimatedValue: price, estimateBasis: 'Giá được đặt riêng trong kịch bản kiểm thử.' } : { price };
  return createApprovedProduct(seller, { categoryId: category.id, title: `E2E ${label} ${run}`, description: 'Dữ liệu giả cho kiểm thử E2E', condition: 'NEW', ...valuation, status: 'ACTIVE', saleMode, initialQuantity: qty });
}
const demoEvent = (minutes, startsInSeconds) => api('/operations/auction-events/demo', { method: 'POST', token: admin.token, body: { durationMinutes: minutes, startsInSeconds } });
async function draft(seller, event, label, start = '100000', step = '10000') {
  const p = await product(seller, label, 'AUCTION', 1, start);
  const a = await api('/seller/auctions', { method: 'POST', token: seller.token, key: uuid(), body: { productId: p.id, eventId: event.id, startingPrice: start, increment: step } });
  return { id: a.id, productId: p.id };
}
const schedule = (seller, id) => raw(`/seller/auctions/${id}/schedule`, { method: 'POST', token: seller.token });
const bid = (buyer, id, amount) => raw(`/auctions/${id}/bids`, { method: 'POST', token: buyer.token, key: uuid(), body: { amount: String(amount) } });
const detail = (id) => api('/auctions/' + id);
const reputation = (buyer) => api('/me/reputation', { token: buyer.token });
const funds = (seller) => api('/seller/funds', { token: seller.token });
const money = (o, k) => Number(o.funds[k]);

const providerCallback = (payment, transactionId, eventAt, status = 'SUCCEEDED') => {
  const event = { reference: payment.merchant_reference, amount: String(payment.requested_amount), status, transactionId, eventAt };
  const canonical = JSON.stringify(Object.fromEntries(Object.entries(event).sort(([a], [c]) => a.localeCompare(c))));
  const signature = createHmac('sha256', SIGNING_KEY).update(canonical).digest('hex');
  return raw('/integrations/payment/NEXUS_PAYMENT_SIMULATOR/callback', { method: 'POST', body: event, headers: { 'X-Demo-Signature': signature } });
};
const restartBackend = async () => {
  const [cmd, ...args] = RESTART.split(' ');
  const r = spawnSync(cmd, args, { encoding: 'utf8', timeout: 240000, windowsHide: true });
  return r.status === 0 && /up/.test(r.stdout ?? '');
};
const wonNotifications = async (buyer) => (await api('/me/notifications?size=100', { token: buyer.token })).filter((n) => n.kind === 'AUCTION_WON');
const b = await browser();
const ui = async (who) => page(b, { session: who });
try {
  const S1 = await newSeller('s1'), S2 = await newSeller('s2');
  const S3 = await newSeller('s3');
  const B1 = await newBuyer('b1'), B2 = await newBuyer('b2'), B3 = await newBuyer('b3'), B4 = await newBuyer('b4'), B5 = await newBuyer('b5'), B6 = await newBuyer('b6');
  log('accounts ready');

  const shop = await product(S1, 'hang-co-dinh', 'FIXED_PRICE', 3, '120000');
  const quote = async (buyer, productId) => {
    const addr = (await api('/me/addresses', { token: buyer.token })).find((x) => x.is_default).id;
    const body = { items: [{ productId, quantity: 1 }], addressId: addr };
    const q = await api('/checkout/quote', { method: 'POST', token: buyer.token, body });
    return api('/checkout', { method: 'POST', token: buyer.token, key: uuid(), body: { ...body, quoteReference: q.quoteReference } });
  };
  const sale = await quote(B4, shop.id);
  const attempt = await api(`/orders/${sale.id}/payments`, { method: 'POST', token: B4.token, key: uuid() });
  await api(`/demo/payments/${attempt.id}/events`, { method: 'POST', token: support.token, body: { outcome: 'SUCCEEDED' } });
  const afterPay = await funds(S1);
  R.ok('E01 a paid order is PENDING (120000 - 5% fee = 114000) and nothing is available', money(afterPay, 'pending') === 114000 && money(afterPay, 'available') === 0, JSON.stringify(afterPay.funds));
  const ship = await api(`/seller/orders/${sale.id}/shipment`, { method: 'POST', token: S1.token, key: uuid() });
  await api(`/demo/shipments/${ship.id}/events`, { method: 'POST', token: support.token, body: { status: 'HANDED_OVER' }, key: uuid() });
  await api(`/demo/shipments/${ship.id}/events`, { method: 'POST', token: support.token, body: { status: 'DELIVERED' }, key: uuid() });
  await api(`/orders/${sale.id}/confirm-receipt`, { method: 'POST', token: B4.token });
  const released = await until(async () => { const f = await funds(S1); return money(f, 'available') === 114000 ? f : null; }, 30000);
  R.ok('E02 completion moves exactly the net 114000 to AVAILABLE, once', !!released && money(released, 'pending') === 0, JSON.stringify(released?.funds));

  const e1 = await demoEvent(5, 75);
  const e2 = await demoEvent(5, 600);
  const events = await api('/auction-events');
  R.ok('A01 the public list shows both events with their phase from the server clock', [e1.id, e2.id].every((id) => events.some((e) => e.id === id)) && events.find((e) => e.id === e1.id).phase === 'UPCOMING');
  const sellerPage = await ui(S1);
  await open(sellerPage, 'seller/auctions/new');
  await sellerPage.getByText(/Đã đăng 0\/3 sản phẩm/).first().waitFor({ timeout: 15000 }).catch(() => {});
  R.ok('A02 the editor lists the events with the quota "0/3" for this Seller', (await sellerPage.getByText(/Đã đăng 0\/3 sản phẩm/).count()) >= 1);
  await shot(sellerPage, 'auction-funds/a02-editor-event-picker');

  const drafts = [];
  for (let i = 1; i <= 5; i++) drafts.push(await draft(S1, e1, 'lo-' + i));
  const results = await Promise.all(drafts.map((d) => schedule(S1, d.id)));
  const ok = results.filter((r) => r.status === 200 || r.status === 201), refused = results.filter((r) => r.status === 409);
  R.ok('A03 five parallel schedules into one event: exactly 3 succeed, 2 are refused EVENT_QUOTA_EXCEEDED', ok.length === 3 && refused.length === 2 && refused.every((r) => r.json?.code === 'EVENT_QUOTA_EXCEEDED'), results.map((r) => r.status + ':' + (r.json?.code ?? '')).join(' '));
  const lots = drafts.filter((_, i) => results[i].status < 300);
    const quota1 = await api('/seller/auction-quota', { token: S1.token });
  const q1 = quota1.find((q) => q.event_id === e1.id), q2 = quota1.find((q) => q.event_id === e2.id);
  R.ok('A04 the quota shows 3/3 for event 1 and 0/3 for event 2', q1?.used === 3 && q1?.remaining === 0 && (q2 ? q2.used === 0 : true), JSON.stringify(quota1));
  const otherEventLot = await draft(S1, e2, 'lo-su-kien-2');
  const inOther = await schedule(S1, otherEventLot.id);
  R.ok('A05 a 4th lot goes into the OTHER event (events are counted separately)', inOther.status < 300, String(inOther.status));
  await open(sellerPage, 'seller/auctions/new');
  await sellerPage.reload({ waitUntil: 'networkidle' });
  await sellerPage.getByText(/hết suất/).first().waitFor({ timeout: 15000 }).catch(() => {});
  R.ok('A06 the full event is shown as "hết suất" and cannot be chosen', (await sellerPage.getByText(/hết suất/).count()) >= 1 && (await sellerPage.locator('input[type=radio]:disabled').count()) >= 1);
  await shot(sellerPage, 'auction-funds/a06-event-full');

  const noBids = await draft(S2, e1, 'khong-ai-dat');
  const forB3 = await draft(S2, e1, 'cho-b3');
  const forB5 = await draft(S2, e1, 'cho-b5'), forB6 = await draft(S3, e1, 'cho-b6');
  R.ok('A07 another Seller has an independent quota in the same event (three lots, the fourth would be refused)', (await schedule(S2, noBids.id)).status < 300 && (await schedule(S2, forB3.id)).status < 300 && (await schedule(S2, forB5.id)).status < 300 && (await schedule(S3, forB6.id)).status < 300);
  const fourthOfS2 = await draft(S2, e1, 'lo-thu-tu-cua-s2');
  const refusedFourth = await schedule(S2, fourthOfS2.id);
  R.ok('A08 the 4th lot of that Seller in the same event is refused', refusedFourth.status === 409 && refusedFourth.json?.code === 'EVENT_QUOTA_EXCEEDED');

  await sleepUntil(e1.starts_at, 4000);
  const live = await until(async () => { const all = await Promise.all([...lots, forB3, forB5, forB6].map((l) => detail(l.id))); return all.every((x) => x.status === 'ACTIVE') ? all : null; }, 60000);
  R.ok('B00 all lots of the event are ACTIVE once it starts', !!live);
  const [L1, L2, L3] = lots;

  const early1 = await bid(B2, L1.id, 100000);
  const early2 = await bid(B1, L2.id, 100000), early3 = await bid(B1, L3.id, 100000), early4 = await bid(B3, forB3.id, 100000);
  await bid(B5, forB5.id, 100000); await bid(B6, forB6.id, 100000);
  R.ok('B01 early bids are accepted without extension', [early1, early2, early3, early4].every((r) => r.status < 300 && r.json?.extended === false), [early1, early2, early3, early4].map((r) => r.status).join(','));
  const base = (await detail(L1.id)).ends_at;
  let price = 100000, bidder = B1, lastEnds = base, extensions = 0;
  for (let i = 0; i < 3; i++) {
    await sleepUntil(new Date(Date.parse(lastEnds) - 40000).toISOString());
    price += 10000;
    const r = await bid(bidder, L1.id, price);
    if (r.status < 300 && r.json?.extended === true && Date.parse(r.json.ends_at) - Date.parse(lastEnds) === 60000) { extensions++; lastEnds = r.json.ends_at; }
    log(`extension round ${i + 1}: status ${r.status} extended=${r.json?.extended} ends_at=${r.json?.ends_at}`);
    bidder = bidder === B1 ? B2 : B1;
  }
  const d1 = await detail(L1.id);
  R.ok('B02 three bids in the last minute extend the lot three times by exactly 60 s each (no cap)', extensions === 3 && d1.extensions.length === 3 && Date.parse(d1.ends_at) - Date.parse(base) === 180000, `ends ${base} -> ${d1.ends_at}`);
  const roomB1 = await ui(B1);
  await open(roomB1, 'auctions/' + L1.id);
  await roomB1.getByTestId('extension-list').waitFor({ timeout: 15000 }).catch(() => {});
  R.ok('B04 the room lists every extension as +60 s', (await roomB1.getByTestId('extension-list').locator('li').count()) === 3);
  await shot(roomB1, 'auction-funds/b04-extension-history');

  await sleepUntil(base, 6000);
  const settled = await until(async () => { const x = await Promise.all([L2, L3, forB3, noBids, forB5, forB6].map((l) => detail(l.id))); return x.every((a) => a.status !== 'ACTIVE') ? x : null; }, 60000);
  const [w2, w3, wB3, nb, wB5, wB6] = settled ?? [];
  R.ok('C01 lots without a bid close as NO_BIDS, lots with bids as WON', nb?.status === 'NO_BIDS' && [w2, w3, wB3, wB5, wB6].every((x) => x?.status === 'WON'), [w2, w3, wB3, nb].map((x) => x?.status).join(','));
  const o2 = await api('/orders/' + (await api('/seller/auctions', { token: S1.token })).find((a) => a.id === L2.id).order_id, { token: B1.token });
  const due = Date.parse(o2.payment_due_at), ready = Date.parse(w2.settled_at);
  R.ok(`C02 payment_due_at = result ready + ${WINDOW}s window (not the bid time, not 24h)`, Math.abs(due - ready - WINDOW * 1000) <= 2000 && Date.parse(w2.winner_payment_due_at) === due, `ready ${w2.settled_at} due ${o2.payment_due_at}`);

  const pre = { l1: await detail(L1.id), won: (await wonNotifications(B1)).map((n) => n.entity_id).sort(), o2due: o2.payment_due_at };
  if (RESTART) {
    R.ok('G01 the backend is stopped and started on the same database', await restartBackend());
    const post = await detail(L1.id);
    R.ok('G02 the extended lot keeps its real end and history through the restart (still open, or settled only after that end)', post.ends_at === pre.l1.ends_at && post.extensions.length === pre.l1.extensions.length
      && (post.status === 'ACTIVE' || (post.status === 'WON' && Date.parse(post.settled_at) >= Date.parse(pre.l1.ends_at))), `${pre.l1.ends_at} -> ${post.ends_at} ${post.status}`);
    const o2post = await api('/orders/' + o2.id, { token: B1.token });
    const wonAfter = (await wonNotifications(B1)).map((n) => n.entity_id).sort();
    R.ok('G03 after the restart each won lot has still ONE order, the same due time, and ONE won-notification per order', o2post.payment_due_at === pre.o2due && JSON.stringify(wonAfter) === JSON.stringify(pre.won) && new Set(wonAfter).size === wonAfter.length, JSON.stringify({ pre: pre.won.length, after: wonAfter.length }));
  } else R.skip('G01 backend restart in the middle of an extended lot', 'NEXUS_E2E_BE_RESTART is not set');

  const orderB5 = (await api('/seller/auctions', { token: S2.token })).find((a) => a.id === forB5.id).order_id;
  const orderB6 = (await api('/seller/auctions', { token: S3.token })).find((a) => a.id === forB6.id).order_id;
  const pay5 = await api(`/orders/${orderB5}/payments`, { method: 'POST', token: B5.token, key: uuid() });
  const pay6 = await api(`/orders/${orderB6}/payments`, { method: 'POST', token: B6.token, key: uuid() });
  R.ok('H01 inside the window a payment attempt can be started for both orders', pay5.status === 'PENDING' && pay6.status === 'PENDING', `${pay5.status} ${pay6.status}`);

  const orderB3 = (await api('/seller/auctions', { token: S2.token })).find((a) => a.id === forB3.id).order_id;
  const pay3 = await api(`/orders/${orderB3}/payments`, { method: 'POST', token: B3.token, key: uuid() });
  const winsB3 = await ui(B3);
  await open(winsB3, 'auction-wins');
  await winsB3.getByText(/Hạn thanh toán/).first().waitFor({ timeout: 15000 }).catch(() => {});
  await shot(winsB3, 'auction-funds/c03-win-card-countdown');
  const winsB1 = await ui(B1);
  await open(winsB1, 'auction-wins');
  R.ok('C03 the win page shows the payment deadline countdown and the rule', (await winsB1.getByText(/Hạn thanh toán/).count()) >= 1 && (await winsB1.getByText(/Quá hạn thanh toán phiên thắng/).count()) >= 1);

  await sleepUntil(w2.winner_payment_due_at, 1000);
  const afterTwo = await until(async () => { const r = await reputation(B1); return r.score <= 80 ? r : null; }, 90000);
  R.ok('D01 two verified overdue orders: score 100 -> 90 -> 80 and two NO_PAYMENT_PENALTY entries', afterTwo?.score === 80 && afterTwo.entries.filter((e) => e.entry_type === 'NO_PAYMENT_PENALTY').length === 2, JSON.stringify(afterTwo && { score: afterTwo.score, n: afterTwo.entries.length }));
  const o2After = await api('/orders/' + o2.id, { token: B1.token });
  R.ok('D02 the overdue order is CANCELLED', o2After.status === 'CANCELLED', o2After.status);
  const repB3 = await reputation(B3);
  const orderB3Now = await api('/orders/' + orderB3, { token: B3.token });
  R.ok('D03 B3 has a pending (UNKNOWN-to-us) payment: order stays awaiting, score stays 100, NO penalty', repB3.score === 100 && orderB3Now.status === 'AWAITING_PAYMENT', `${repB3.score} ${orderB3Now.status}`);
  await open(winsB3, 'auction-wins');
  await winsB3.getByTestId('win-reconciling').waitFor({ timeout: 15000 }).catch(() => {});
  R.ok('D04 the win card says the payment is being reconciled', (await winsB3.getByTestId('win-reconciling').count()) === 1);
  await shot(winsB3, 'auction-funds/d04-reconciling');
  await api(`/demo/payments/${pay3.id}/reconcile`, { method: 'POST', token: support.token, body: { outcome: 'FAILED' } });
  const b3After = await until(async () => { const r = await reputation(B3); return r.score === 90 ? r : null; }, 90000);
  R.ok('D05 after a verified FAILED answer the overdue order costs B3 10 points', b3After?.score === 90, String(b3After?.score));

  const dueIso = w2.winner_payment_due_at;
  const inTime = await providerCallback(pay5, 'E96-' + run + '-IN', new Date(Date.parse(dueIso) - 20000).toISOString());
  const o5 = await api('/orders/' + orderB5, { token: B5.token });
  R.ok('H02 a capture whose PROVIDER time is inside the window pays the order even though the callback arrives after the deadline', inTime.status === 200 && o5.status === 'PAID' && o5.payment_review_status === 'NONE' && (await reputation(B5)).score === 100, `${inTime.status} ${o5.status} ${o5.payment_review_status}`);
  const late = await providerCallback(pay6, 'E96-' + run + '-LATE', new Date(Date.parse(dueIso) + 30000).toISOString());
  const o6 = await until(async () => { const o = await api('/orders/' + orderB6, { token: B6.token }); return o.status === 'CANCELLED' ? o : null; }, 90000);
  const review6 = await api(`/operations/orders/${orderB6}/payment-review`, { token: support.token });
  R.ok('H03 a capture whose PROVIDER time is after the deadline never pays the order: it opens a financial review (REFUND_ALL) and the order is cancelled', late.status === 200 && !!o6 && o6.payment_review_status === 'REQUIRED' && review6.allowed_decisions.includes('REFUND_ALL'), `${late.status} ${o6?.status} ${o6?.payment_review_status}`);
  const payAfter = await raw('/orders/' + o2.id + '/payments', { method: 'POST', token: B1.token, key: uuid() });
  R.ok('H04 a payment cannot be started on an order whose deadline passed (409)', payAfter.status === 409, String(payAfter.status));
  const payPage = await ui(B1);
  await open(payPage, 'orders/' + o2.id + '/pay');
  R.ok('H05 the payment page of the expired order offers no way to pay', (await payPage.getByRole('button', { name: /Thanh toán qua VNPAY|Tạo lần thanh toán mô phỏng/ }).count()) === 0);
  await shot(payPage, 'auction-funds/h05-expired-order-pay-page');

  const last = await detail(L1.id);
  await sleepUntil(last.ends_at, 6000);
  const l1won = await until(async () => { const x = await detail(L1.id); return x.status === 'WON' ? x : null; }, 60000);
  R.ok('B05 the extended lot closes only after its final end and the last bidder wins', !!l1won && Date.parse(l1won.settled_at) >= Date.parse(last.ends_at), `ends ${last.ends_at} settled ${l1won?.settled_at}`);
  const l1order = (await api('/seller/auctions', { token: S1.token })).find((a) => a.id === L1.id).order_id;
  const l1pre = { due: (await api('/orders/' + l1order, { token: B1.token })).payment_due_at, won: (await wonNotifications(B1)).map((n) => n.entity_id).sort() };
  if (RESTART) {
    R.ok('G04 the backend is stopped and started again after the result', await restartBackend());
    const l1post = await api('/orders/' + l1order, { token: B1.token });
    const wonNow = (await wonNotifications(B1)).map((n) => n.entity_id).sort();
    R.ok('G05 one winner order for the extended lot, due time unchanged, one won-notification per order (3 lots won by this Buyer)', l1post.payment_due_at === l1pre.due && JSON.stringify(wonNow) === JSON.stringify(l1pre.won) && new Set(wonNow).size === 3
      && Date.parse(l1post.payment_due_at) - Date.parse(l1won.settled_at) === WINDOW * 1000, `${wonNow.length}`);
  } else R.skip('G04 backend restart after the result', 'NEXUS_E2E_BE_RESTART is not set');
  await sleepUntil(l1won.winner_payment_due_at, 1000);
  const afterThree = await until(async () => { const r = await reputation(B1); return r.suspension?.active ? r : null; }, 90000);
  R.ok('D06 the third violation in 30 days: score 70 and NEW bids are blocked for 7 days', afterThree?.score === 70 && Math.abs(Date.parse(afterThree.suspension.blocked_until) - Date.parse(afterThree.suspension.starts_at) - 7 * 86400000) < 2000, JSON.stringify(afterThree?.suspension));
  const fresh = await demoEvent(10, 15);
  const sFresh = await draft(S2, fresh, 'lo-moi-sau-khoa');
  await schedule(S2, sFresh.id);
  await sleepUntil(fresh.starts_at, 4000);
  await until(async () => (await detail(sFresh.id)).status === 'ACTIVE', 40000);
  const refusedBid = await bid(B1, sFresh.id, 100000);
  R.ok('D07 a suspended Buyer cannot place a NEW bid (403 BID_SUSPENDED)', refusedBid.status === 403 && refusedBid.json?.code === 'BID_SUSPENDED', `${refusedBid.status} ${refusedBid.json?.code}`);
  const repPage = await ui(B1);
  await open(repPage, 'reputation');
  await repPage.getByTestId('reputation-score').waitFor({ timeout: 15000 }).catch(() => {});
  R.ok('D08 the reputation page shows 70 / 100, 3 / 3 violations and the block with its end', (await repPage.getByTestId('reputation-score').innerText()).startsWith('70') && (await repPage.getByTestId('reputation-violations').innerText()).includes('3 / 3') && (await repPage.getByTestId('reputation-lost').innerText()).includes('mức tối đa 30 điểm') && !(await repPage.locator('body').innerText()).includes('Đã bị trừ tổng cộng') && (await repPage.getByTestId('suspension-notice').count()) === 1);
  await shot(repPage, 'auction-funds/d08-suspended');
  await open(repPage, 'auctions/' + sFresh.id);
  await repPage.getByTestId('suspension-notice').waitFor({ timeout: 15000 }).catch(() => {});
  R.ok('D09 the auction room shows the block instead of the bid form', (await repPage.getByTestId('suspension-notice').count()) === 1 && (await repPage.getByRole('button', { name: /Đặt giá|Xác nhận đặt/ }).count()) === 0);
  await shot(repPage, 'auction-funds/d09-room-blocked');
  const penalty = afterThree.entries.find((e) => e.entry_type === 'NO_PAYMENT_PENALTY');
  const reversed = await raw(`/operations/reputation/entries/${penalty.id}/reverse`, { method: 'POST', token: admin.token, body: { reason: 'E2E: đối soát lại, thanh toán đã tới' } });
  const afterReverse = await until(async () => { const r = await reputation(B1); return r.score === 80 && !r.suspension?.active ? r : null; }, 20000);
  R.ok('D10 Admin reversal restores 10 points and lifts the block (rolling count 3 -> 2)', reversed.status < 300 && !!afterReverse, `${reversed.status} ${JSON.stringify(afterReverse && afterReverse.score)}`);
  await open(repPage, 'reputation');
  await repPage.reload({ waitUntil: 'networkidle' });
  await repPage.getByTestId('reputation-score').waitFor({ timeout: 15000 });
  R.ok('D10b after the reversal the page shows 80 / 100, 2 / 3 violations, 20 points below the maximum and no block', (await repPage.getByTestId('reputation-score').innerText()).startsWith('80') && (await repPage.getByTestId('reputation-violations').innerText()).includes('2 / 3')
    && (await repPage.getByTestId('reputation-lost').innerText()).includes('mức tối đa 20 điểm') && (await repPage.getByTestId('suspension-notice').count()) === 0);
  await shot(repPage, 'auction-funds/d10b-after-reversal');
  const retry = await bid(B1, sFresh.id, 100000);
  R.ok('D11 after the reversal the Buyer can bid again', retry.status < 300, String(retry.status));
  const again = await raw(`/operations/reputation/entries/${penalty.id}/reverse`, { method: 'POST', token: admin.token, body: { reason: 'lần hai' } });
  R.ok('D12 reversing the same penalty twice returns the SAME reversal and gives no second 10 points', again.status < 300 && again.json?.id === reversed.json?.id && (await reputation(B1)).score === 80, `${again.status}`);

  const fundsPage = await ui(S1);
  await open(fundsPage, 'seller/funds');
  await fundsPage.getByTestId('balance-available').waitFor({ timeout: 15000 }).catch(() => {});
  // Balances are hidden (••••••) until the person presses the show button; the first look must therefore be hidden, then shown.
  const maskedFirst = (await fundsPage.getByTestId('balance-available').innerText()).includes('•');
  if (maskedFirst) await fundsPage.getByTestId('balance-toggle').click();
  R.ok('E03the funds page shows the five balances (available 114.000)', (await fundsPage.getByTestId('balance-available').innerText()).includes('114.000'));
  const withdrawUi = async (amount) => {
    await fundsPage.getByLabel(/Số tiền rút/).fill(String(amount));
    await fundsPage.getByLabel(/Tôi xác nhận gửi yêu cầu rút/).check();
    await fundsPage.getByRole('button', { name: /Gửi yêu cầu rút/ }).click();
    await fundsPage.getByTestId('withdraw-result').waitFor({ timeout: 20000 }).catch(() => {});
    return (await fundsPage.getByTestId('withdraw-result').innerText().catch(() => ''));
  };
  const okText = await withdrawUi(50000);
  const f1 = await funds(S1);
  R.ok('E04 UI withdrawal 50.000 succeeds in the simulator: available 64.000, withdrawn 50.000', /hoàn tất/.test(okText) && money(f1, 'available') === 64000 && money(f1, 'withdrawn') === 50000, okText + ' ' + JSON.stringify(f1.funds));
  await shot(fundsPage, 'auction-funds/e04-withdraw-ok');
  await api('/demo/payout-simulator', { method: 'PUT', token: support.token, body: { outcome: 'FAILED' } });
  await open(fundsPage, 'seller/funds');
  const failText = await withdrawUi(10000);
  const f2 = await funds(S1);
  R.ok('E05 a FAILED simulator answer returns the money once: available stays 64.000', /hoàn lại/.test(failText) && money(f2, 'available') === 64000 && money(f2, 'withdrawing') === 0, failText + ' ' + JSON.stringify(f2.funds));
  await api('/demo/payout-simulator', { method: 'PUT', token: support.token, body: { outcome: 'UNKNOWN' } });
  await open(fundsPage, 'seller/funds');
  const unkText = await withdrawUi(4000);
  const f3 = await funds(S1);
  R.ok('E06 an UNKNOWN answer keeps 4.000 withdrawing (not available, not withdrawn) and says so', /đang được giữ/.test(unkText) && money(f3, 'withdrawing') === 4000 && money(f3, 'available') === 60000, unkText + ' ' + JSON.stringify(f3.funds));
  await shot(fundsPage, 'auction-funds/e06-withdraw-unknown');
  const open1 = (await api('/seller/withdrawals', { token: S1.token })).find((w) => w.status === 'UNKNOWN');
  await api(`/demo/withdrawals/${open1.id}/resolve`, { method: 'POST', token: support.token, body: { outcome: 'SUCCEEDED' } });
  await api('/demo/payout-simulator', { method: 'PUT', token: support.token, body: { outcome: 'SUCCEEDED' } });
  const keys = Array.from({ length: 5 }, () => uuid());
  const race = await Promise.all(keys.map((k) => raw('/seller/withdrawals', { method: 'POST', token: S1.token, key: k, body: { amount: '40000' } })));
  R.ok('E07 five parallel withdrawals of 40.000 from 60.000: one succeeds, four INSUFFICIENT_FUNDS', race.filter((r) => r.status < 300).length === 1 && race.filter((r) => r.json?.code === 'INSUFFICIENT_FUNDS').length === 4, race.map((r) => r.status).join(','));
  const sameKey = uuid();
  const twin = await Promise.all([raw('/seller/withdrawals', { method: 'POST', token: S1.token, key: sameKey, body: { amount: '5000' } }), raw('/seller/withdrawals', { method: 'POST', token: S1.token, key: sameKey, body: { amount: '5000' } })]);
  R.ok('E08 the same Idempotency-Key twice returns the same withdrawal', twin[0].json?.id && twin[0].json.id === twin[1].json?.id);
  const fEnd = await funds(S1);
  const total = money(fEnd, 'available') + money(fEnd, 'withdrawing') + money(fEnd, 'withdrawn') + money(fEnd, 'pending') + money(fEnd, 'held');
  R.ok('E09 ledger invariant: available + withdrawing + withdrawn = 114.000 released (nothing created or lost)', money(fEnd, 'available') + money(fEnd, 'withdrawing') + money(fEnd, 'withdrawn') === 114000 && total === 114000, JSON.stringify(fEnd.funds));
  const chain = [...fEnd.ledger].reverse();
  let okChain = true, prev = 0;
  for (const l of chain) { if (l.entry_type === 'ORDER_RELEASE') prev += Number(l.amount); else if (l.entry_type === 'WITHDRAW_HOLD') prev -= Number(l.amount); else if (l.entry_type === 'WITHDRAW_RELEASE') prev += Number(l.amount); if (Number(l.available_after) !== prev) okChain = false; }
  R.ok('E10 every ledger entry\'s available_after follows from the previous one', okChain && Number(fEnd.ledger[0].available_after) === money(fEnd, 'available'));
  await fundsPage.reload({ waitUntil: 'networkidle' });
  await fundsPage.getByTestId('withdrawal-list').waitFor({ timeout: 15000 }).catch(() => {});
  await fundsPage.locator('[data-withdrawal-status="FAILED"]').first().waitFor({ timeout: 10000 }).catch(() => {});
  R.ok('E11the history lists succeeded, failed and the resolved withdrawal', (await fundsPage.locator('[data-withdrawal-status="FAILED"]').count()) >= 1 && (await fundsPage.locator('[data-withdrawal-status="SUCCEEDED"]').count()) >= 2);
  await shot(fundsPage, 'auction-funds/e11-withdrawal-history');
  const report = await ui(S1);
  await open(report, 'seller/reports');
  await report.getByTestId('report-totals').waitFor({ timeout: 15000 }).catch(() => {});
  const totalsText = await report.getByTestId('report-totals').innerText().catch(() => '');
  const apiReport = await api('/seller/reports/sales', { token: S1.token });
  R.ok('E12 the sales report counts only the paid order: 1 order, gross 120.000, fee 6.000, net 114.000, matching the API', apiReport.totals.orders === 1 && apiReport.totals.gross === '120000' && apiReport.totals.fees === '6000' && apiReport.totals.net === '114000' && totalsText.includes('114.000'), totalsText.replace(/\n/g, ' '));
  await shot(report, 'auction-funds/e12-sales-report');

  const menu = async (who, route) => { const p = await ui(who); await open(p, route); const t = await p.locator('nav, aside').allInnerTexts(); await p.context().close(); return t.join(' '); };
  const buyerMenu = await menu(B1, 'profile'), sellerMenu = await menu(S1, 'profile');
  R.ok('F01 Buyer menu has reputation and wallet, no seller funds', /Uy tín của tôi/.test(buyerMenu) && /Ví của tôi/.test(buyerMenu) && !/Số dư & rút tiền/.test(buyerMenu));
  R.ok('F02 Seller menu has funds and the report, no wallet, cart or won lots', /Số dư & rút tiền/.test(sellerMenu) && /Báo cáo bán hàng/.test(sellerMenu) && !/Ví của tôi/.test(sellerMenu) && !/Giỏ hàng/.test(sellerMenu) && !/Lô đấu giá đã thắng/.test(sellerMenu));
  const guarded = await ui(B1);
  await open(guarded, 'seller/funds');
  R.ok('F03 a Buyer who opens the Seller funds route does not get the page', (await guarded.getByTestId('balance-available').count()) === 0);
  const codes = {
    'Seller cannot read a Buyer reputation': (await raw('/me/reputation', { token: S1.token })).status,
    'Seller cannot top up the Buyer wallet': (await raw('/wallet/topups', { method: 'POST', token: S1.token, key: uuid(), body: { amount: '100000' } })).status,
    'Seller cannot bid': (await bid(S1, sFresh.id, 200000)).status,
    'Buyer cannot read Seller funds': (await raw('/seller/funds', { token: B1.token })).status,
    'Buyer cannot withdraw': (await raw('/seller/withdrawals', { method: 'POST', token: B1.token, key: uuid(), body: { amount: '1000' } })).status,
    'Support cannot withdraw': (await raw('/seller/withdrawals', { method: 'POST', token: support.token, key: uuid(), body: { amount: '1000' } })).status,
    'Admin cannot withdraw': (await raw('/seller/withdrawals', { method: 'POST', token: admin.token, key: uuid(), body: { amount: '1000' } })).status,
    'Support cannot reverse a penalty': (await raw(`/operations/reputation/entries/${penalty.id}/reverse`, { method: 'POST', token: support.token, body: { reason: 'không được phép' } })).status,
    'Anonymous cannot read reports': (await raw('/seller/reports/sales')).status,
  };
  for (const [what, status] of Object.entries(codes)) R.ok('F04 ' + what, status === 403 || status === 401 || status === 409, String(status));
  R.ok('F05 the Admin payout endpoint no longer exists (nobody approves a payout)', (await raw('/admin/payables/' + uuid() + '/payout', { method: 'POST', token: admin.token })).status >= 400);
} catch (e) {
  R.ok('E2E aborted by an unexpected error', false, String(e?.stack ?? e));
} finally {
  await b.close().catch(() => {});
}
const failed = R.failed;
writeEvidence('auction-funds.json', { suite: 'auction-funds', run, windowSeconds: WINDOW, passed: R.checks.length - failed, failed, checks: R.checks });
console.log(`\n${R.checks.length - failed}/${R.checks.length} ${failed ? 'FAILED: ' + failed : 'PASS'}`);
process.exit(failed ? 1 : 0);
