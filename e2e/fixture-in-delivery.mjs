import { apiCall, login, Report, writeEvidence, uuid, ensureAddress, createApprovedProduct } from './lib.mjs';

const R = new Report('fixture-in-delivery');
const ev = {};
try {
  const seller = await login('seller-a'), buyer = await login('buyer-b'), support = await login('support');
  const cat = (await apiCall('/categories'))[0].id;
  const tag = uuid().slice(0, 6).toUpperCase();
  const p = await createApprovedProduct(seller, { categoryId: cat, sku: `E2E-IND-${tag}`, title: `Hiện vật E2E đang giao ${tag}`, description: 'Dữ liệu giả cho kiểm thử trạng thái IN_DELIVERY.', condition: 'NEW', price: '250000', image: '/assets/stitch/strap.webp', status: 'ACTIVE' });
  await apiCall(`/seller/products/${p.id}/adjustments`, { method: 'POST', token: seller.token, key: uuid(), body: { delta: 1, reason: 'Nhập kiểm thử IN_DELIVERY' } });
  for (const i of await apiCall('/me/cart', { token: buyer.token })) await apiCall('/me/cart/items/' + i.id, { method: 'DELETE', token: buyer.token });
  const body = { items: [{ productId: p.id, quantity: 1 }], addressId: await ensureAddress(buyer) };
  const quote = await apiCall('/checkout/quote', { method: 'POST', token: buyer.token, body });
  const order = await apiCall('/checkout', { method: 'POST', token: buyer.token, key: uuid(), body: { ...body, quoteReference: quote.quoteReference } });
  ev.order = order.id;
  const pay = await apiCall(`/orders/${order.id}/payments`, { method: 'POST', token: buyer.token, key: uuid(), body: { method: 'VNPAY' } });
  await apiCall(`/demo/payments/${pay.id}/events`, { method: 'POST', token: support.token, body: { outcome: 'SUCCEEDED' } });
  await apiCall(`/seller/orders/${order.id}/prepare`, { method: 'POST', token: seller.token });
  const ship = await apiCall(`/seller/orders/${order.id}/shipment`, { method: 'POST', token: seller.token, key: uuid() });
  await apiCall(`/demo/shipments/${ship.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'HANDED_OVER' } });
  const k = uuid();
  await apiCall(`/demo/shipments/${ship.id}/events`, { method: 'POST', token: support.token, key: k, body: { status: 'IN_TRANSIT' } });
  const replay = await apiCall(`/demo/shipments/${ship.id}/events`, { method: 'POST', token: support.token, key: k, body: { status: 'IN_TRANSIT' } });
  const o = await apiCall('/orders/' + order.id, { token: buyer.token });
  ev.status = o.status;
  R.ok('order is IN_DELIVERY with a SUCCEEDED payment', o.status === 'IN_DELIVERY' && (o.payments ?? []).some((x) => x.status === 'SUCCEEDED'), o.status);
  R.ok('carrier event replay with the same key is a REPLAY (no second transition)', replay?.effect === 'REPLAY', JSON.stringify(replay).slice(0, 120));
  const late = await apiCall(`/demo/shipments/${ship.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'HANDED_OVER' } }).catch((e) => e);
  const o2 = await apiCall('/orders/' + order.id, { token: buyer.token });
  R.ok('older carrier event does not move the order backwards', o2.status === 'IN_DELIVERY' && (o2.shipment?.delivery_status ?? 'IN_TRANSIT') === 'IN_TRANSIT', `${o2.status}/${o2.shipment?.delivery_status} ${late?.status ?? late?.effect ?? ''}`);
} catch (e) { R.ok('fixture completed', false, e.message); }
writeEvidence('fixture-in-delivery.json', { at: new Date().toISOString(), ...ev, checks: R.checks });
console.log(`\n${R.checks.length - R.failed}/${R.checks.length} in-delivery fixture checks PASS`);
process.exit(R.failed ? 1 : 0);
