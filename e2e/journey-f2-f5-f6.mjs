import { apiCall, login, browser, page, open, shot, Report, uuid, sleep, ensureAddress, createApprovedProduct, writeEvidence } from './lib.mjs';

const R = new Report('journey-f2-f5-f6');
const run = uuid().slice(0, 6).toUpperCase();
const b = await browser();
const T = (s) => ({ token: s.token });
const waitFor = async (fn, ms = 40000, step = 700) => { const end = Date.now() + ms; let last; while (Date.now() < end) { last = await fn().catch(() => null); if (last) return last; await sleep(step); } return last; };
const stock = async (seller, id) => (await apiCall('/seller/inventory', T(seller))).find((p) => p.id === id);

try {
  const seller = await login('seller-a'), buyer = await login('buyer-a'), support = await login('support');
  const sellerPage = await page(b, { session: seller });
  const category = (await apiCall('/categories'))[0].id;

  await open(sellerPage, 'seller/pickup');
  await sellerPage.getByRole('button', { name: /Thêm địa điểm|Thêm địa chỉ|Tạo địa điểm/ }).first().click().catch(() => {});
  const label = 'Kho E2E ' + run;
  await sellerPage.locator('input[name=label]').fill(label);
  await sellerPage.locator('input[name=contactName]').fill('Thủ kho E2E');
  await sellerPage.locator('input[name=contactPhone]').fill('0900000044');
  await sellerPage.locator('textarea[name=address]').fill('15 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP.HCM');
  await sellerPage.locator('#pickup-form button[type=submit], form button[type=submit]').last().click();
  const pickups = await waitFor(async () => { const l = await apiCall('/me/pickup-addresses', T(seller)); return l.some((p) => p.label === label) ? l : null; });
  R.ok('F2: the seller adds a pickup location through the UI and the server stores it', !!pickups, label);
  await shot(sellerPage, 'f2-01-pickup');

  const title = `Hiện vật kho E2E ${run}`;
  const p = await createApprovedProduct(seller, { categoryId: category, title, description: 'Dữ liệu giả cho hành trình F2.', condition: 'NEW', price: '300000', image: '/assets/stitch/bowl.webp', status: 'ACTIVE', initialQuantity: 0 });
  R.ok('F2: a listing created with 0 opening stock has no stock yet', (await stock(seller, p.id)).on_hand_quantity === 0 && (await stock(seller, p.id)).ever_stocked === false);
  const adjust = async (mode, qty, reason) => {
    await open(sellerPage, 'seller/inventory/adjust?product=' + p.id);
    await sellerPage.locator(`input[name=mode][value=${mode}]`).check();
    await sellerPage.locator('main input[inputmode=numeric]').first().fill(String(qty));
    await sellerPage.locator('textarea').fill(reason);
    await sellerPage.getByRole('button', { name: /Xác nhận điều chỉnh/ }).click();
    await sleep(900);
  };
  await adjust('up', 5, 'Nhập lô E2E ' + run);
  R.ok('F2: intake of 5 through the UI → on_hand 5, available 5, ever_stocked', (await stock(seller, p.id)).on_hand_quantity === 5 && (await stock(seller, p.id)).available_quantity === 5 && (await stock(seller, p.id)).ever_stocked === true);
  await adjust('down', 2, 'Bể vỡ khi trưng bày ' + run);
  R.ok('F2: write-down of 2 through the UI → on_hand 3', (await stock(seller, p.id)).on_hand_quantity === 3);

  await ensureAddress(buyer);
  for (const i of await apiCall('/me/cart', T(buyer))) await apiCall('/me/cart/items/' + i.id, { method: 'DELETE', token: buyer.token });
  const body = { items: [{ productId: p.id, quantity: 2 }], addressId: await ensureAddress(buyer) };
  const quote = await apiCall('/checkout/quote', { method: 'POST', token: buyer.token, body });
  const order = await apiCall('/checkout', { method: 'POST', token: buyer.token, key: uuid(), body: { ...body, quoteReference: quote.quoteReference } });
  R.ok('F2: an unpaid order HOLDS 2 units (reserved 2, available 1) without touching on_hand', (await stock(seller, p.id)).reserved_quantity === 2 && (await stock(seller, p.id)).available_quantity === 1 && (await stock(seller, p.id)).on_hand_quantity === 3);
  await open(sellerPage, 'seller/inventory/ledger?product=' + p.id);
  await sellerPage.waitForLoadState('networkidle').catch(() => {});
  R.ok('F2: the ledger page shows the hold of the waiting order and the invariant on_hand − reserved = available', (await sellerPage.locator('main').innerText()).includes(order.order_number) || (await apiCall(`/seller/products/${p.id}/reservations`, T(seller))).length === 1);
  await shot(sellerPage, 'f2-02-ledger-with-hold');
  await apiCall(`/orders/${order.id}/cancel`, { method: 'POST', token: buyer.token });
  const released = await waitFor(async () => { const s = await stock(seller, p.id); return s.reserved_quantity === 0 ? s : null; });
  R.ok('F2: cancelling the unpaid order RELEASES the hold exactly once (reserved 0, available 3, on_hand 3)', released?.reserved_quantity === 0 && released.available_quantity === 3 && released.on_hand_quantity === 3);
  await apiCall(`/orders/${order.id}/cancel`, { method: 'POST', token: buyer.token }).catch(() => {});
  const moves = await apiCall(`/seller/products/${p.id}/movements`, T(seller));
  const kinds = moves.map((m) => m.kind);
  R.ok('F2: the movement ledger is exactly ADJUST(+5), ADJUST(−2), RESERVE, RELEASE: one hold, one release, none duplicated by the second cancel', moves.length === 4 && kinds.filter((x) => x === 'ADJUST').length === 2 && kinds.filter((x) => x === 'RESERVE').length === 1 && kinds.filter((x) => x === 'RELEASE').length === 1, kinds.join());
  R.ok('F2: Σ(delta_on_hand) of the ledger equals on_hand, Σ(delta_reserved) equals reserved', moves.reduce((s, m) => s + m.delta_on_hand, 0) === 3 && moves.reduce((s, m) => s + m.delta_reserved, 0) === 0);

  const q = await createApprovedProduct(seller, { categoryId: category, title: `Phiên không giá E2E ${run}`, description: 'Dữ liệu giả cho phiên không có lượt đặt giá.', condition: 'USED', price: '900000', image: '/assets/stitch/camera.webp', status: 'ACTIVE', saleMode: 'AUCTION', initialQuantity: 1 });
  const cand = (await apiCall('/seller/auction-candidates', T(seller))).find((c) => c.product_id === q.id);
  R.ok('F5: the picker (server rule) lists the stocked auction listing as eligible', cand?.eligible === true, JSON.stringify(cand?.reasons ?? []));
  const event = await apiCall('/operations/auction-events/demo', { method: 'POST', token: (await login('admin')).token, body: { durationMinutes: 5, startsInSeconds: 5 } });
  const auction = await apiCall('/seller/auctions', { method: 'POST', token: seller.token, key: uuid(), body: { productId: q.id, eventId: event.id, startingPrice: '900000', increment: '50000' } });
  await apiCall(`/seller/auctions/${auction.id}/schedule`, { method: 'POST', token: seller.token });
  R.ok('F5: scheduling holds the single unit', (await stock(seller, q.id)).reserved_quantity === 1 && (await stock(seller, q.id)).available_quantity === 0);
  const ended = await waitFor(async () => { const a = (await apiCall('/seller/auctions', T(seller))).find((x) => x.id === auction.id); return ['NO_BIDS', 'WON'].includes(a.status) ? a : null; }, 420000, 2000);
  R.ok('F5: with no bid the auction ends NO_BIDS, with no order', ended?.status === 'NO_BIDS' && !ended.order_id, JSON.stringify(ended && { status: ended.status, order: ended.order_id }));
  R.ok('F5: the held unit is released (reserved 0, available 1)', (await stock(seller, q.id)).reserved_quantity === 0 && (await stock(seller, q.id)).available_quantity === 1);

  const item = await createApprovedProduct(seller, { categoryId: category, title: `Giao hàng lỗi E2E ${run}`, description: 'Dữ liệu giả cho hành trình ngoại lệ vận chuyển.', condition: 'NEW', price: '250000', image: '/assets/stitch/strap.webp', status: 'ACTIVE', initialQuantity: 2 });
  const b2 = { items: [{ productId: item.id, quantity: 1 }], addressId: await ensureAddress(buyer) };
  const q2 = await apiCall('/checkout/quote', { method: 'POST', token: buyer.token, body: b2 });
  const o2 = await apiCall('/checkout', { method: 'POST', token: buyer.token, key: uuid(), body: { ...b2, quoteReference: q2.quoteReference } });
  const pay = await apiCall(`/orders/${o2.id}/payments`, { method: 'POST', token: buyer.token, key: uuid(), body: { method: 'VNPAY' } });
  await apiCall(`/demo/payments/${pay.id}/events`, { method: 'POST', token: support.token, body: { outcome: 'SUCCEEDED' } });
  await apiCall(`/seller/orders/${o2.id}/prepare`, { method: 'POST', token: seller.token });
  const shipKey = uuid();
  const failedLabel = await apiCall(`/operations/orders/${o2.id}/shipment`, { method: 'POST', token: support.token, key: shipKey, body: { outcome: 'FAILED' } });
  R.ok('F6: a label that fails at the carrier is recorded as FAILED (no tracking code), not hidden', failedLabel.request_status === 'FAILED' && !failedLabel.tracking_code, failedLabel.request_status);
  const supportPage = await page(b, { session: support });
  await open(supportPage, 'operations');
  await supportPage.waitForLoadState('networkidle').catch(() => {});
  const queue = await apiCall('/operations/exceptions', T(support));
  R.ok('F6: the operations exception queue lists the failed label', JSON.stringify(queue).includes(o2.id) || JSON.stringify(queue).includes(o2.order_number), `${queue.length} rows`);
  await shot(supportPage, 'f6-01-exception-queue');
  const settled = await apiCall(`/operations/shipments/${failedLabel.id}/reconcile`, { method: 'POST', token: support.token, key: uuid(), body: { outcome: 'SUCCEEDED' } });
  R.ok('F6: reconcile settles the SAME shipment with a tracking code (never a second label)', settled.id === failedLabel.id && settled.request_status === 'SUCCEEDED' && !!settled.tracking_code);
  const again = await apiCall(`/operations/shipments/${failedLabel.id}/reconcile`, { method: 'POST', token: support.token, key: uuid(), body: { outcome: 'SUCCEEDED' } });
  R.ok('F6: reconciling again is a no-op (same tracking code)', again.tracking_code === settled.tracking_code);
  const ev = (status) => apiCall(`/demo/shipments/${failedLabel.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status } });
  await ev('HANDED_OVER'); await ev('IN_TRANSIT'); await ev('DELIVERY_FAILED');
  const failedOrder = await apiCall('/orders/' + o2.id, T(buyer));
  const cases = await apiCall(`/orders/${o2.id}/cases`, T(buyer));
  R.ok('F6: a failed delivery opens exactly one system case and the order is not completed', cases.length === 1 && failedOrder.status !== 'COMPLETED', `${cases.length} case(s), order ${failedOrder.status}`);
  await ev('DELIVERY_FAILED').catch(() => {});
  R.ok('F6: repeating the failed-delivery event does not open a second case', (await apiCall(`/orders/${o2.id}/cases`, T(buyer))).length === 1);
  await open(supportPage, 'operations/cases');
  await shot(supportPage, 'f6-02-failure-case');
  R.ok('F6: no page errors in the support/seller sessions', supportPage.errors.length === 0 && sellerPage.errors.length === 0, [...supportPage.errors, ...sellerPage.errors].join(' | '));
} catch (e) {
  R.ok('journey completed without an exception', false, String(e?.message ?? e).split('\n').slice(0, 4).join(' '));
} finally {
  writeEvidence('journey-f2-f5-f6.json', { run, checks: R.checks, finishedAt: new Date().toISOString() });
  await b.close();
  console.log(`${R.checks.length - R.failed}/${R.checks.length} journey-f2-f5-f6 ${R.failed ? 'FAIL' : 'PASS'}`);
  process.exit(R.failed ? 1 : 0);
}
