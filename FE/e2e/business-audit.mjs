import { join } from 'node:path';
import { devices } from '@playwright/test';
import { apiCall, browser, ensureAddress, ensureLiveAuction, loginThroughPage, open, page, Report, ROOT, shot, sleep, uuid, writeEvidence } from './lib.mjs';

const report = new Report('business-audit');
// Run against a disposable demo stack with payment and carrier simulators enabled.
const b = await browser();
const image = join(ROOT, 'FE', 'public', 'assets', 'stitch', 'camera.webp');
const run = uuid().slice(0, 6).toUpperCase();
const tag = 'Máy ảnh QA ' + run;
const idFrom = (p, area) => p.url().match(new RegExp(area + '/([0-9a-f-]{36})'))?.[1];
const touch = devices[process.env.NEXUS_DEVICE_PROFILE]?.hasTouch ?? false;
async function activate(locator) {
  if (!touch) return locator.click({ timeout: 15000 });
  // Center the control as a shopper would scroll it clear of a fixed header or checkout bar.
  await locator.evaluate((node) => node.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await locator.tap({ timeout: 15000 });
}
const click = (scope, name) => activate(scope.getByRole('button', { name }).first());
const post = (s, path, body) => apiCall(path, { ...s, method: 'POST', body, key: uuid() });
const assert = (ok, name) => { if (!ok) throw new Error(name); report.ok(name, true); };
async function until(get, accept, message) {
  for (let attempt = 0; attempt < 36; attempt++) {
    const response = await get();
    if (accept(response)) return response;
    await sleep(350);
  }
  throw new Error(message);
}
async function flow(name, work) {
  try { await work(); report.ok(name, true); }
  catch (error) { report.ok(name, false, error.message.split('\n').slice(0, 8).join(' ')); }
}

try {
  const roles = ['buyer-a', 'buyer-b', 'seller-a', 'seller-b', 'support', 'admin'];
  const sessions = {};
  const pages = {};
  for (const role of roles) {
    const p = await page(b);
    p.setDefaultTimeout(15000);
    p.setDefaultNavigationTimeout(60000);
    pages[role] = p;
    sessions[role] = await loginThroughPage(p, role);
    report.ok('Đăng nhập giao diện ' + role, true);
  }
  const [buyer, other, seller, , support, admin] = roles.map((role) => pages[role]);
  const [bs, os, ss, secondSs, ts, adminSession] = roles.map((role) => sessions[role]);
  const getOrder = (id) => apiCall('/orders/' + id, bs);
  const orderStatus = (id, status) => until(() => getOrder(id), (o) => o.status === status, `Đơn chưa chuyển sang ${status}`);
  let product;
  let completed;
  let auction;
  let shippingCode;

  await flow('Đăng bán, tải ảnh, gửi duyệt và công khai', async () => {
    await open(seller, 'seller/products/new?mode=sale');
    await click(seller, /^Đăng bán$/);
    await seller.getByTestId('form-problems').waitFor();
    await seller.locator('input[name=title]').fill(tag);
    await seller.locator('textarea[name=description]').fill('Máy ảnh dùng để nghiệm thu Nexus. Hình ảnh minh họa của bộ kiểm thử.');
    await seller.locator('input[name=initialQuantity]').fill('4');
    await seller.locator('input[name=price]').fill('120000');
    const categories = await apiCall('/categories');
    const category = categories.find((c) => c.code === 'OTHER') ?? categories[0];
    await seller.locator('select[name=categoryId]').selectOption(category.id);
    await seller.getByTestId('image-upload').setInputFiles(image);
    await seller.getByAltText('Ảnh đại diện đã tải lên').waitFor();
    await click(seller, /^Đăng bán$/);
    await seller.waitForURL(/seller\/products\?saved=[0-9a-f-]{36}/, { waitUntil: 'domcontentloaded' });
    const id = new URLSearchParams(new URL(seller.url()).hash.split('?')[1]).get('saved');
    const mine = (await apiCall('/seller/products', ss)).find((p) => p.id === id);
    assert(/^[A-Z0-9]+-\d{4}-\d{4,}$/.test(mine.sku_code), 'SKU đúng quy tắc, không nhập mã bằng tay');
    await open(seller, 'seller/products');
    await click(seller.locator(`tr[data-sku="${mine.sku_code}"]`), /Gửi duyệt/);
    await open(support, 'operations/moderation');
    for (const box of await support.locator(`li[data-sku="${mine.sku_code}"]`).locator('fieldset input[type=checkbox]').all()) await box.check({ force: true });
    await click(support.locator(`li[data-sku="${mine.sku_code}"]`), /^Duyệt$/);
    product = await until(() => apiCall('/products?q=' + encodeURIComponent(run)), (items) => items.some((p) => p.id === id), 'Sản phẩm chưa công khai').then((items) => items.find((p) => p.id === id));
    assert(product.available_quantity === 4, 'Duyệt xong sản phẩm hiện công khai với bốn đơn vị tồn');
  });

  await flow('Người bán tạo chiến dịch hỗ trợ phí vận chuyển', async () => {
    await open(seller, 'seller/coupons');
    await click(seller, 'Tạo chiến dịch mới');
    const form = seller.getByTestId('coupon-editor');
    const code = 'VANCHUYEN' + run;
    await form.getByLabel(/Tự đặt mã/).check();
    await form.locator('input.uppercase').fill(code);
    await form.getByLabel(/^Tên chiến dịch/).fill('Hỗ trợ vận chuyển ' + run);
    await form.getByLabel(/^Loại chiến dịch/).selectOption('FREESHIP');
    await form.getByLabel(/Giảm phí vận chuyển tối đa/).fill('10000');
    await form.getByLabel(/Đơn tối thiểu/).fill('0');
    await click(form, 'Phát hành ngay');
    await seller.getByText('Đã tạo chiến dịch.', { exact: true }).waitFor();
    shippingCode = code;
  });

  async function makeOrder(coupon) {
    if (!product) throw new Error('Chưa có sản phẩm kiểm thử đã duyệt.');
    await ensureAddress(bs);
    const cart = await apiCall('/me/cart', bs);
    for (const item of cart) await apiCall('/me/cart/items/' + item.id, { ...bs, method: 'DELETE' });
    await open(buyer, 'products/' + product.id);
    // Start an independent purchase with fresh stock, cart, and session queries.
    await buyer.reload({ waitUntil: 'domcontentloaded' });
    await click(buyer, /Thêm vào giỏ/i);
    await until(() => apiCall('/me/cart', bs), (items) => items.length === 1, 'Giỏ chưa có sản phẩm');
    await open(buyer, 'checkout');
    if (coupon) {
      const panel = buyer.getByTestId('coupon-panel');
      await panel.getByLabel('Nhập mã giảm giá').fill(coupon);
      await click(panel, 'Áp dụng');
    }
    await click(buyer, /Tính phí vận chuyển/);
    if (coupon) await buyer.getByTestId('shipping-discount-line').getByText(/Cửa hàng hỗ trợ vận chuyển/).waitFor();
    await activate(buyer.getByTestId('place-order'));
    await buyer.waitForURL(/#\/orders\/[0-9a-f-]{36}/);
    return idFrom(buyer, 'orders');
  }

  async function fundAndDeliver(id) {
    const current = await apiCall('/wallet', bs);
    if (BigInt(current.balance) < 300000n) {
      const topup = await post(bs, '/wallet/topups', { amount: '1000000' });
      await post(ts, '/demo/wallet-topups/' + topup.id + '/events', { outcome: 'SUCCEEDED' });
    }
    await open(buyer, 'orders/' + id + '/pay');
    // The fixture top-up uses the API outside this browser, so reload its cached wallet before selecting the method.
    await buyer.reload({ waitUntil: 'domcontentloaded' });
    const methods = buyer.getByTestId('payment-methods');
    await methods.getByRole('radio', { name: /Ví NEXUS/i }).check();
    await methods.getByRole('button', { name: /bằng ví/i }).click();
    const paid = await orderStatus(id, 'PAID');
    assert(paid.payments.some((p) => p.provider_mode === 'WALLET'), 'Ví thanh toán, đơn tự ghi đã thanh toán');
    await open(seller, 'seller/fulfillment');
    const packing = seller.locator(`tr[data-order="${paid.order_number}"]`);
    await click(packing, /^Lấy hàng$/);
    await seller.getByRole('tab', { name: /Đã đóng gói/ }).click();
    await click(packing, /^Tạo vận đơn$/);
    const labeled = await until(() => getOrder(id), (o) => !!o.shipment?.tracking_code, 'Chưa tạo được vận đơn');
    for (const status of ['HANDED_OVER', 'IN_TRANSIT', 'DELIVERED']) {
      await post(ts, '/demo/shipments/' + labeled.shipment.id + '/events', { status });
    }
    return orderStatus(id, 'DELIVERED');
  }
  await flow('Giỏ, thanh toán ví, lấy hàng, vận đơn, nhận hàng và chứng từ', async () => {
    const id = await makeOrder(shippingCode);
    await fundAndDeliver(id);
    await open(buyer, 'orders/' + id);
    await click(buyer, /^Đã nhận hàng$/);
    await click(buyer, /^Xác nhận$/);
    completed = await orderStatus(id, 'COMPLETED');
    assert(completed.status === 'COMPLETED', 'Người mua xác nhận, đơn hoàn tất');
    await open(buyer, 'orders/' + id + '/invoice');
    await buyer.getByRole('heading', { name: /Chứng từ|Hóa đơn/i }).first().waitFor();
    await open(seller, 'seller/payables');
    await seller.getByText(completed.order_number, { exact: false }).first().waitFor();
    await shot(buyer, 'business/chung-tu');
  });
  await flow('Cửa hàng theo dõi và sản phẩm xem gần đây', async () => {
    if (!product) throw new Error('Chưa có sản phẩm kiểm thử đã duyệt.');
    const shop = await apiCall('/shops/' + product.seller_id);
    await apiCall('/shop-follows/' + product.seller_id, { ...bs, method: 'DELETE' });
    await open(buyer, 'shops/' + product.seller_id);
    await click(buyer, /^Theo dõi cửa hàng/);
    await until(() => apiCall('/shop-follows', bs), (shops) => shops.some((item) => item.id === shop.id), 'Chưa lưu theo dõi cửa hàng');
    await open(buyer, 'followed-shops');
    const followedLink = `main a[href="#/shops/${shop.id}"]`;
    await buyer.locator(followedLink).first().waitFor();
    await open(other, 'followed-shops');
    assert(await other.locator(followedLink).count() === 0, 'Danh sách cửa hàng riêng theo người mua');
    await open(buyer, 'products/' + product.id);
    await buyer.getByRole('heading', { name: tag, exact: true }).first().waitFor();
    await open(buyer, 'recently-viewed');
    await buyer.getByRole('link', { name: tag, exact: true }).first().waitFor();
  });
  await flow('Đánh giá cửa hàng và sản phẩm, người bán phản hồi, hỗ trợ kiểm duyệt', async () => {
    if (!completed) throw new Error('Chưa có đơn kiểm thử hoàn tất.');
    await open(buyer, 'orders/' + completed.id);
    const reviewText = 'Đánh giá giao dịch thử ' + run;
    for (const [name, stars] of [['Cửa hàng', 5], [tag, 4]]) {
      const target = buyer.getByRole('article', { name, exact: true });
      await click(target, 'Viết đánh giá');
      await target.getByRole('radio', { name: stars + ' sao' }).check();
      await target.locator('textarea').fill(reviewText);
      await click(target, 'Gửi đánh giá');
      await target.getByText(reviewText, { exact: true }).waitFor();
    }
    await open(seller, 'seller/orders/' + completed.id);
    const target = seller.getByRole('article', { name: 'Cửa hàng', exact: true });
    await click(target, 'Phản hồi đánh giá');
    await target.locator('textarea').fill('Phản hồi đơn kiểm thử ' + run);
    await click(target, 'Gửi phản hồi');
    await target.getByText('Phản hồi đơn kiểm thử ' + run).waitFor();
    await open(support, 'operations/review-moderation');
    // the page may be hidden for the time being (FE/src/shared/lib/hiddenPages.ts): then the moderation step is skipped, and said so
    const notThere = support.getByText('Đường dẫn này không tồn tại');
    await notThere.or(support.getByRole('searchbox')).first().waitFor();
    if (await notThere.count()) console.log('SKIP  Kiểm duyệt đánh giá đang tạm ẩn');
    else {
      await support.getByRole('searchbox').fill(completed.order_number);
      await support.getByRole('searchbox').press('Enter');
      const item = support.getByRole('article').filter({ has: support.getByRole('heading', { name: tag }) }).first();
      await click(item, 'Ẩn đánh giá');
      await item.locator('textarea').fill('Đánh giá tạo riêng cho kiểm thử kiểm duyệt.');
      await click(item, 'Xác nhận ẩn');
      await item.waitFor({ state: 'hidden' });
    }
  });
  await flow('Khiếu nại có ảnh, nhân viên xử lý, quản trị duyệt hoàn toàn bộ', async () => {
    const id = await makeOrder();
    const order = await fundAndDeliver(id);
    await open(buyer, 'orders/' + id);
    await click(buyer, 'Khiếu nại đơn hàng');
    const form = buyer.getByTestId('complaint-form');
    await form.locator('textarea[name=description]').fill('Hình minh họa cho hồ sơ kiểm thử có bằng chứng.');
    await form.getByTestId('complaint-photos').setInputFiles(image);
    await form.getByAltText('Ảnh bằng chứng 1').waitFor();
    await click(form, 'Gửi khiếu nại');
    await open(support, 'operations/cases');
    const row = support.locator(`li[data-case-order="${order.order_number}"]`);
    await click(row, 'Nhận hồ sơ');
    await click(row, /Đơn #/);
    await row.getByText('Ảnh của người mua (1)').waitFor();
    const decision = row.getByTestId('decision-form');
    await decision.locator('select[name=decision]').selectOption('REFUND_NO_RETURN');
    await decision.locator('textarea[name=note]').fill('Duyệt theo dữ liệu giả để kiểm tra hoàn tiền toàn bộ.');
    await click(decision, /^Quyết định$/);
    await open(admin, 'admin/refunds');
    const refund = admin.locator(`li[data-refund-order="${order.order_number}"]`);
    await refund.getByTestId('refund-context').waitFor();
    await refund.getByRole('link', { name: 'Mở hồ sơ liên quan' }).click();
    await admin.waitForURL(/#\/operations\/cases\?case=[0-9a-f-]{36}/);
    await admin.locator(`li[data-case-order="${order.order_number}"]`).getByText('Ảnh của người mua (1)').waitFor();
    await open(admin, 'admin/refunds');
    await click(refund, 'Duyệt hoàn tiền');
    await click(refund, /^Xác nhận$/);
    await orderStatus(id, 'REFUNDED');
    const [buyerId, sellerId, supportId, adminId] = await Promise.all([bs, ss, ts, adminSession].map(async (session) => (await apiCall('/me', session)).id));
    const audit = await apiCall('/operations/audit?q=' + id, adminSession);
    const expected = [
      ['ORDER.CREATED', buyerId], ['PAYMENT.WALLET_PAID', buyerId], ['SHIPMENT.REQUESTED', sellerId],
      ['CASE.OPENED', buyerId], ['CASE.CLAIMED', supportId], ['CASE.DECISION', supportId], ['REFUND.APPROVED', adminId],
    ];
    for (const [action, actor] of expected) {
      if (!audit.some((entry) => entry.action === action && entry.actor_id === actor && entry.order_id === id
        && Number.isFinite(Date.parse(entry.occurred_at)))) throw new Error('Thiếu bản ghi hoặc lệch tác nhân: ' + action);
    }
    await shot(admin, 'business/hoan-tien');
  });
  await flow('Theo dõi phiên, bật nhắc, kiểm cách ly hai người mua', async () => {
    auction = await ensureLiveAuction(secondSs);
    await apiCall('/me/auction-watch/' + auction.id, { ...bs, method: 'DELETE' });
    await open(buyer, 'auctions/' + auction.id);
    await click(buyer, /^Theo dõi phiên$/);
    await buyer.getByLabel('Nhắc trước khi mở và kết thúc').click();
    await until(() => apiCall('/me/auction-watch/' + auction.id, bs), (state) => state.remind, 'Chưa ghi tùy chọn nhắc lô');
    await open(buyer, 'auction-watch');
    await buyer.locator(`main a[href="#/auctions/${auction.id}"]`).waitFor();
    assert((await apiCall('/me/auction-watch/' + auction.id, bs)).remind, 'Nhắc lô giữ sau khi chuyển trang');
    await open(other, 'auction-watch');
    assert(!(await apiCall('/me/auction-watch/' + auction.id, os)).following, 'Tài khoản khác không thấy lô đã lưu');
    await shot(buyer, 'business/lo-theo-doi');
  });
  await flow('Lịch tháng và nhật ký quản trị', async () => {
    await open(admin, 'admin/auction-calendar');
    await admin.getByRole('heading', { name: /Lịch phiên đấu giá/ }).first().waitFor();
    await click(admin, /Mở lịch tháng/);
    await open(admin, 'admin/audit');
    await admin.getByRole('heading', { name: /Nhật ký kiểm toán/i }).first().waitFor();
  });
  await flow('Trợ lý, chính sách có nguồn và chuyển CSKH', async () => {
    await open(buyer, 'messages/assistant');
    await buyer.getByRole('searchbox').fill('ma giam gia');
    await buyer.getByRole('searchbox').press('Enter');
    await buyer.getByRole('link', { name: /Đọc hướng dẫn|Mã giảm giá và miễn phí vận chuyển/ }).waitFor();
    await click(buyer, 'Gặp nhân viên');
    await buyer.locator('textarea').fill('Hỗ trợ kiểm mã giảm giá cho hồ sơ nghiệm thu ' + run);
    await click(buyer, 'Gửi cho nhân viên');
    await open(support, 'operations/conversations');
    await support.getByText(new RegExp(run)).first().waitFor();
    await shot(support, 'business/ho-tro');
  });
} finally {
  await b.close();
  writeEvidence('business-audit.json', { failed: report.failed, checks: report.checks });
}
console.log(`${report.checks.length - report.failed}/${report.checks.length} business checks PASS`);
process.exitCode = report.failed ? 1 : 0;
