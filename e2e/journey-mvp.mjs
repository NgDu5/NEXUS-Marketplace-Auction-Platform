import { FE, apiCall, login, browser, page, open, shot, Report, uuid, sleep, writeEvidence } from './lib.mjs';

const R = new Report('journey-mvp');
const run = uuid().slice(0, 6).toUpperCase();
const STRONG = 'E2e-Strong!Pass-2026';
const b = await browser();
const support = await login('support');
const admin = await login('admin');
const T = (s) => ({ token: s.token });

const clickButton = async (scope, name, { timeout = 15000 } = {}) => {
  const btn = scope.getByRole('button', { name }).first();
  await btn.waitFor({ state: 'visible', timeout });
  await btn.click();
  await sleep(500);
};
const confirmIfAsked = async (scope) => { const ok = scope.getByRole('button', { name: 'Xác nhận' }).first(); if (await ok.isVisible().catch(() => false)) { await ok.click(); await sleep(500); } };
const waitFor = async (fn, ms = 20000, step = 500) => { const end = Date.now() + ms; let last; while (Date.now() < end) { last = await fn().catch(() => null); if (last) return last; await sleep(step); } return last; };
const sessionOf = (p) => p.evaluate(() => ({ token: sessionStorage.getItem('nexus.session'), id: sessionStorage.getItem('nexus.sessionId') }));
const reloadOn = async (p, route) => { await open(p, route); await p.reload({ waitUntil: 'networkidle' }).catch(() => {}); await sleep(400); };

async function uiLogin(p, email, password) {
  await open(p, 'login');
  await p.fill('input[name=email]', email);
  await p.fill('input[name=password]', password);
  await p.getByRole('button', { name: /Đăng nhập/i }).last().click();
  await p.waitForFunction(() => !!sessionStorage.getItem('nexus.session'), null, { timeout: 10000 });
  await p.waitForLoadState('networkidle').catch(() => {});
}

async function uiRegister(p, { fullName, email, phone, seller = null }) {
  await open(p, seller ? 'register?type=seller' : 'register');
  await p.fill('input[name=fullName]', fullName);
  await p.fill('input[name=email]', email);
  await p.fill('input[name=phone]', phone);
  await p.fill('input[name=password]', STRONG);
  await p.locator('input[autocomplete="new-password"]').last().fill(STRONG);
  if (seller) {
    await p.fill('input[name=shopName]', seller.shop);
    await p.fill('input[name=identityNumber]', '012345678901');
    await p.locator('[data-testid=photos-paper] input[type=file]').setInputFiles({ name: 'giay-to.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64') });
    await p.locator('[data-testid=photos-paper] img').waitFor({ timeout: 15000 });
    await p.fill('input[name=payoutBank]', 'Demo Bank');
    await p.fill('input[name=payoutAccountName]', 'FAKE E2E');
    await p.fill('input[name=payoutAccountNumber]', '9704123456789012');
    await p.getByRole('button', { name: /Gửi hồ sơ & tạo tài khoản/ }).click();
    await p.getByText('Đã gửi hồ sơ đăng ký bán hàng').waitFor({ timeout: 15000 });
  } else {
    await p.getByRole('button', { name: /^Tạo tài khoản/ }).click();
    await p.getByText('Đã tạo tài khoản Người mua').waitFor({ timeout: 15000 });
  }
}

async function uiAddAddress(p, label, street) {
  await open(p, 'addresses');
  const first = p.getByRole('button', { name: /Thêm địa chỉ/ }).first();
  await first.waitFor({ timeout: 15000 });
  await first.click();
  const form = p.getByTestId('address-form');
  await form.waitFor();
  await form.locator('input[name=label]').fill(label);
  await form.locator('select[name=province]').selectOption('HCM');
  await form.locator('select[name=ward]').selectOption('HCM-001');
  await form.locator('input[name=streetLine]').fill(street);
  await form.getByRole('button', { name: /Thêm địa chỉ|Lưu địa chỉ/ }).click();
  await p.getByTestId('address-list').getByText(label).waitFor({ timeout: 15000 });
}

async function sellerCreatesProduct(p, staffPage, { title, price, qty }) {
  await reloadOn(p, 'seller/products/new');
  R.ok(`${title}: the editor has no SKU field (the server generates it) but asks for the opening stock`, (await p.locator('input[name=sku]').count()) === 0 && (await p.locator('input[name=initialQuantity]').count()) === 1);
  await p.fill('input[name=title]', title);
  await p.fill('textarea[name=description]', 'Hiện vật tạo bởi hành trình E2E ' + run + '. Dữ liệu giả cho demo.');
  await p.fill('input[name=initialQuantity]', String(qty));
  await p.fill('input[name=price]', price);
  await p.selectOption('select[name=status]', 'ACTIVE');
  await p.getByRole('button', { name: /Tạo sản phẩm/ }).click();
  await p.waitForURL(/seller\/products\/[0-9a-f-]+\/edit\?saved=1/, { timeout: 15000 });
  const id = p.url().match(/products\/([0-9a-f-]{36})/)[1];
  const created = (await apiCall('/seller/products', { token: (await sessionOf(p)).token })).find((x) => x.id === id);
  const sku = created.sku_code;
  R.ok(`${title}: SKU is nine generated digits and the opening stock is ${qty}`, /^[0-9]{9}$/.test(sku) && created.available_quantity === qty && created.ever_stocked === (qty > 0), `${sku} / ${created.available_quantity}`);
  await open(p, 'seller/products');
  const row = p.locator(`tr[data-sku="${sku}"]`);
  await row.waitFor({ timeout: 15000 });
  R.ok(`${title}: a new product is not reviewed yet`, /Chưa gửi duyệt/.test(await row.innerText()));
  if (qty === 0) {
    R.ok(`${title}: zero opening stock reads "Chưa nhập tồn", not "Hết hàng"`, (await row.getByTestId('stock-never').count()) === 1 && (await row.getByTestId('stock-out').count()) === 0);
    return { id, sku };
  }
  await clickButton(row, /Gửi duyệt/);
  await row.getByText('Chờ duyệt').waitFor({ timeout: 15000 });
  await open(staffPage, 'operations/moderation');
  const item = staffPage.locator(`li[data-sku="${sku}"]`);
  await item.waitFor({ timeout: 15000 });
  for (const box of await item.locator('fieldset input[type=checkbox]').all()) await box.check({ force: true });
  await clickButton(item, /^Duyệt$/);
  await sleep(800);
  return { id, sku };
}

async function buyerBuys(p, productId, title) {
  for (const item of await apiCall('/me/cart', T(await sessionOf(p)))) await apiCall('/me/cart/items/' + item.id, { method: 'DELETE', token: (await sessionOf(p)).token });
  await open(p, 'products/' + productId);
  await clickButton(p, /^shopping_bags*Mua ngay|^Mua ngay$/);
  await p.waitForURL(/#\/cart/, { timeout: 15000 });
  R.ok('cart lists the product (+1, nothing silently reset)', (await p.getByText(title).count()) > 0);
  await p.getByRole('link', { name: /Tiến hành đặt hàng/ }).first().click();
  await p.waitForURL(/#\/checkout/, { timeout: 15000 });
  await p.getByTestId('address-picker').waitFor({ timeout: 15000 });
  await clickButton(p, /Kiểm tra giá & nhận báo cước/);
  await p.getByTestId('place-order').waitFor({ timeout: 15000 });
  await p.getByTestId('place-order').click();
  await p.waitForURL(/#\/orders\/[0-9a-f-]{36}/, { timeout: 20000 });
  return p.url().match(/orders\/([0-9a-f-]{36})/)[1];
}

async function payShipDeliver({ buyerPage, staffPage, sellerPage, orderId, buyerS, tag, method = 'VNPAY' }) {
  await open(buyerPage, 'orders/' + orderId + '/pay');
  const attempts = buyerPage.getByTestId('payment-attempts');
  await attempts.waitFor({ timeout: 15000 });
  await buyerPage.getByTestId('payment-methods').waitFor({ timeout: 15000 });
  if (method === 'WALLET') {
    R.ok(`${tag}: the wallet option is offered with the balance and is the default when it covers the order`, /Đủ để thanh toán/.test(await buyerPage.getByTestId('wallet-option-note').innerText()));
    await clickButton(attempts, /bằng ví/);
    const paidNow = await waitFor(async () => { const o = await apiCall('/orders/' + orderId, T(buyerS)); return o.status === 'PAID' ? o : null; });
    R.ok(`${tag}: paying from the wallet marks the order PAID at once (no gateway, no staff step)`, paidNow?.status === 'PAID' && paidNow.payments.length === 1 && paidNow.payments[0].provider_mode === 'WALLET', paidNow?.status);
  } else {
    await clickButton(attempts, /Thanh toán qua VNPAY|Tạo lần thanh toán mô phỏng/);
    await attempts.locator('[data-payment-status]').first().waitFor({ timeout: 15000 });
    await open(staffPage, 'operations/orders/' + orderId);
    await clickButton(staffPage, /Mô phỏng thành công/);
    const paid = await waitFor(async () => { const o = await apiCall('/orders/' + orderId, T(buyerS)); return o.status === 'PAID' ? o : null; });
    R.ok(`${tag}: payment confirmed → PAID`, paid?.status === 'PAID', paid?.status);
  }
  await open(sellerPage, 'seller/orders/' + orderId);
  await clickButton(sellerPage, /Bắt đầu chuẩn bị/);
  await clickButton(sellerPage, /Tạo vận đơn mô phỏng/);
  await waitFor(async () => (await apiCall('/orders/' + orderId, T(buyerS))).shipment?.tracking_code);
  await open(staffPage, 'operations/orders/' + orderId);
  for (const label of [/Bưu tá quét tiếp nhận/, /Quét kho trung chuyển/, /Ký nhận & giao thành công/]) await clickButton(staffPage, label);
  const delivered = await waitFor(async () => { const o = await apiCall('/orders/' + orderId, T(buyerS)); return o.status === 'DELIVERED' ? o : null; });
  R.ok(`${tag}: carrier delivered → DELIVERED (not yet completed)`, delivered?.status === 'DELIVERED', delivered?.status);
}

try {
  const staffPage = await page(b, { session: support });
  const adminPage = await page(b, { session: admin });

  const ownerEmail = `e2e-${run.toLowerCase()}-owner@e2e.invalid`;
  const shop = 'Shop E2E ' + run;
  const ownerPage = await page(b);
  await uiRegister(ownerPage, { fullName: 'Chủ Shop E2E ' + run, email: ownerEmail, phone: '0900000031', seller: { shop } });
  await uiLogin(ownerPage, ownerEmail, STRONG);
  const ownerS = await sessionOf(ownerPage);
  const ownerMe = await apiCall('/me', T(ownerS));
  R.ok('E01: the seller sign-up creates ONE account with the SELLER role only, not approved yet', ownerMe.role === 'SELLER' && ownerMe.seller_approved === false && !('roles' in ownerMe));
  R.ok('E01: until approval the account holds no buyer and no selling permission', !ownerMe.permissions.some((x) => /^(CART|CHECKOUT|WALLET|AUCTION\.BID|PRODUCT\.CREATE|INVENTORY|ORDER\.PREPARE)/.test(x)), ownerMe.permissions.join());
  await ownerPage.waitForURL(/#\/seller-application/, { timeout: 15000 });
  await ownerPage.getByText('Hồ sơ đang chờ duyệt').waitFor({ timeout: 15000 });
  R.ok('E01: after sign-in the unapproved seller lands on the application page and sees the waiting notice', (await ownerPage.getByText('Tài khoản người bán đang chờ duyệt').count()) > 0);
  await shot(ownerPage, 'mvp-01-seller-waiting');
  await open(ownerPage, 'seller/products');
  R.ok('E01: the unapproved seller cannot open the selling tools', (await ownerPage.getByText('Không có quyền truy cập trang này').count()) > 0);
  await open(ownerPage, 'wallet');
  R.ok('E01: a SELLER has no wallet page', (await ownerPage.getByText('Không có quyền truy cập trang này').count()) > 0);

  await open(staffPage, 'operations/seller-applications');
  const appRow = staffPage.locator(`li[data-shop="${shop}"]`);
  await appRow.waitFor({ timeout: 15000 });
  await shot(staffPage, 'mvp-02-staff-application-queue');
  for (const box of await appRow.locator('fieldset input[type=checkbox]').all()) await box.check({ force: true });
  await clickButton(appRow, /^Duyệt$/);
  await confirmIfAsked(appRow);
  const nowSeller = await waitFor(async () => { const me = await apiCall('/me', T(ownerS)); return me.seller_approved ? me : null; });
  R.ok('E01: staff approval opens the selling tools of the SAME seller account and adds no buyer role', !!nowSeller && nowSeller.role === 'SELLER' && nowSeller.permissions.includes('PRODUCT.CREATE') && !nowSeller.permissions.includes('CART.MANAGE'), nowSeller?.role);

  await sellerCreatesProduct(ownerPage, staffPage, { title: `Hiện vật chưa nhập tồn ${run}`, price: '150000', qty: 0 });
  const title = `Bình gốm E2E ${run}`;
  const product = await sellerCreatesProduct(ownerPage, staffPage, { title, price: '450000', qty: 4 });
  const productId = product.id;
  const pub = await apiCall('/products?q=' + encodeURIComponent(title));
  R.ok('E01: after staff approval the product is public with 4 in stock', pub.some((p) => p.id === productId && p.available_quantity === 4), JSON.stringify(pub.map((p) => p.available_quantity)));
  await shot(ownerPage, 'mvp-03-seller-product-approved');
  await open(ownerPage, 'seller/auctions/new');
  await ownerPage.getByTestId('auction-blocked').waitFor({ timeout: 15000 });
  const reasons = await ownerPage.locator('[data-reason]').evaluateAll((els) => els.map((e) => e.getAttribute('data-reason')));
  R.ok('E01: the auction picker lists the never-stocked and the fixed-price listings with the SERVER reasons (nothing silently hidden)', reasons.includes('NOT_STOCKED') && reasons.includes('AUCTION_NOT_ENABLED'), reasons.join());

  const buyerEmail = `e2e-${run.toLowerCase()}-buyer@e2e.invalid`;
  const buyerPage = await page(b);
  await uiRegister(buyerPage, { fullName: 'Người Mua E2E ' + run, email: buyerEmail, phone: '0900000032' });
  await uiLogin(buyerPage, buyerEmail, STRONG);
  const buyerS = await sessionOf(buyerPage);
  const buyerMe = await apiCall('/me', T(buyerS));
  R.ok('E01: public sign-up creates a BUYER with a wallet permission and no selling permission', buyerMe.role === 'BUYER' && buyerMe.permissions.includes('WALLET.PAY') && !buyerMe.permissions.includes('PRODUCT.CREATE'));
  await uiAddAddress(buyerPage, 'Công ty E2E', '34 Pasteur');
  await open(buyerPage, 'wallet');
  await buyerPage.getByTestId('wallet-balance').waitFor({ timeout: 15000 });
  R.ok('E01: a new buyer wallet starts at 0 ₫', /^0\s*₫$/.test((await buyerPage.getByTestId('wallet-balance').innerText()).trim()));
  const form = buyerPage.getByTestId('topup-form');
  await form.locator('input[inputmode=numeric]').fill('2000000');
  R.ok('E01 (R02): the server runs the simulator, so the page says "mô phỏng" and never promises a VNPAY gateway', (await buyerPage.getByText('Nạp ví (mô phỏng)').count()) > 0 && (await buyerPage.getByRole('heading', { name: /VNPAY sandbox/ }).count()) === 0);
  await clickButton(form, /Tạo yêu cầu nạp \(mô phỏng\)/);
  const topup = await waitFor(async () => (await apiCall('/wallet/topups', T(buyerS)))[0]);
  R.ok('E01: the top-up is PENDING and credits nothing yet', topup?.status === 'PENDING' && (await apiCall('/wallet', T(buyerS))).balance === '0', topup?.status);
  await buyerPage.reload({ waitUntil: 'networkidle' }); await sleep(500);
  const guideInfo = { guides: await buyerPage.getByTestId('simulator-guide').count(), ids: await buyerPage.getByTestId('topup-id').allTextContents(), buttons: await buyerPage.getByRole('button', { name: /Mô phỏng thành công|Xác nhận|Tiếp tục ở cổng/ }).allInnerTexts() };
  R.ok('E01 (R02/R06): the pending simulated top-up shows the Support guide with its id and offers the buyer no way to confirm it or to resume a gateway', guideInfo.guides === 1 && guideInfo.ids.length === 1 && guideInfo.ids[0].trim() === topup.id && guideInfo.buttons.length === 0, JSON.stringify(guideInfo));
  const resumeTry = await fetch(FE + '/api/v1/wallet/topups/' + topup.id + '/resume', { method: 'POST', headers: { Authorization: 'Bearer ' + buyerS.token } });
  R.ok('E01 (R06): resume of a simulated top-up is refused by the server', resumeTry.status === 409);
  const selfConfirm = await fetch(FE + '/api/v1/demo/wallet-topups/' + topup.id + '/events', { method: 'POST', headers: { Authorization: 'Bearer ' + buyerS.token, 'Content-Type': 'application/json' }, body: JSON.stringify({ outcome: 'SUCCEEDED' }) });
  R.ok('E01 (R02): the buyer cannot confirm their own top-up through the API either', selfConfirm.status === 403 && (await apiCall('/wallet', T(buyerS))).balance === '0');
  R.ok('E01: after a reload the same single pending top-up is still shown (no duplicate)', (await apiCall('/wallet/topups', T(buyerS))).length === 1 && (await buyerPage.locator('[data-topup-status=PENDING]').count()) === 1);
  await apiCall('/demo/wallet-topups/' + topup.id + '/events', { method: 'POST', token: support.token, body: { outcome: 'SUCCEEDED' } });
  await buyerPage.locator('[data-topup-status=SUCCEEDED]').first().waitFor({ timeout: 20000 });
  const credited = await waitFor(async () => (await apiCall('/wallet', T(buyerS))).balance === '2000000' && (await buyerPage.getByTestId('wallet-balance').innerText()).includes('2.000.000'));
  R.ok('E01: the verified success credits the wallet exactly once', !!credited);
  await apiCall('/demo/wallet-topups/' + topup.id + '/events', { method: 'POST', token: support.token, body: { outcome: 'SUCCEEDED' } }).catch(() => {});
  R.ok('E01: replaying the same provider success does not credit again', (await apiCall('/wallet', T(buyerS))).balance === '2000000');
  await shot(buyerPage, 'mvp-04-wallet-topped-up');
  const orderId = await buyerBuys(buyerPage, productId, title);
  const placed = await apiCall('/orders/' + orderId, T(buyerS));
  R.ok('E01: order placed for the buyer with the chosen address copied into it', placed.status === 'AWAITING_PAYMENT' && /Pasteur/.test(placed.delivery_address), placed.delivery_address);
  await shot(buyerPage, 'e01-03-order-placed');

  await payShipDeliver({ buyerPage, staffPage, sellerPage: ownerPage, orderId, buyerS, tag: 'E01', method: 'WALLET' });
  R.ok('E01: the wallet was debited by exactly the order total and the ledger shows it', (await apiCall('/wallet', T(buyerS))).balance === String(2000000 - Number(placed.total_amount)) && (await apiCall('/wallet/ledger?source=ORDER_PAYMENT', T(buyerS))).length === 1);
  await open(buyerPage, 'orders/' + orderId);
  await clickButton(buyerPage, /^Đã nhận hàng$/);
  await confirmIfAsked(buyerPage);
  const completed = await waitFor(async () => { const o = await apiCall('/orders/' + orderId, T(buyerS)); return o.status === 'COMPLETED' ? o : null; });
  R.ok('E01: buyer confirms receipt → COMPLETED', completed?.status === 'COMPLETED', completed?.status);
  await shot(buyerPage, 'e01-04-order-completed');
  await open(ownerPage, 'seller/payables');
  const payRow = ownerPage.locator(`li[data-payable-order="${placed.order_number}"]`);
  await payRow.waitFor({ timeout: 15000 });
  R.ok('E01: the seller sees one payable row for the completed order', (await payRow.count()) === 1);
  const net = String(Math.round((Number(placed.total_amount) - Number(placed.shipping_fee)) * 0.95));
  const available = await waitFor(async () => { const f = await apiCall('/seller/funds', T(ownerS)); return f.funds.available === net ? f : null; });
  R.ok('E01: the order net (goods less 5% fee) became AVAILABLE exactly once', !!available && available.funds.pending === '0' && available.ledger.length >= 1, JSON.stringify(available?.funds));
  await open(adminPage, 'admin/payables');
  const adminPay = adminPage.locator(`li[data-payable-order="${placed.order_number}"]`);
  await adminPay.waitFor({ timeout: 15000 });
  R.ok('E01: the Admin list is read only: there is no payout button and nobody approves a payout', (await adminPage.getByRole('button', { name: /Chi trả/ }).count()) === 0);
  await open(ownerPage, 'seller/funds');
  await ownerPage.getByLabel(/Số tiền rút/).fill(net);
  await ownerPage.getByLabel(/Tôi hiểu đây là mô phỏng/).check();
  await ownerPage.getByRole('button', { name: /Gửi yêu cầu rút/ }).click();
  await ownerPage.getByTestId('withdraw-result').waitFor({ timeout: 20000 });
  const withdrawn = await waitFor(async () => { const f = await apiCall('/seller/funds', T(ownerS)); return f.funds.withdrawn === net ? f : null; });
  R.ok('E01: the Seller withdraws the net by themselves through the DEMO simulator: withdrawn = net, available 0', !!withdrawn && withdrawn.funds.available === '0');

  const title2 = `Bình gốm lỗi E2E ${run}`;
  const product2 = (await sellerCreatesProduct(ownerPage, staffPage, { title: title2, price: '320000', qty: 2 })).id;
  const order2 = await buyerBuys(buyerPage, product2, title2);
  const balanceBefore2 = (await apiCall('/wallet', T(buyerS))).balance;
  await payShipDeliver({ buyerPage, staffPage, sellerPage: ownerPage, orderId: order2, buyerS, tag: 'E02', method: 'WALLET' });
  const o2 = await apiCall('/orders/' + order2, T(buyerS));
  R.ok('E02: the wallet paid the second order', (await apiCall('/wallet', T(buyerS))).balance === String(Number(balanceBefore2) - Number(o2.total_amount)));

  await open(buyerPage, 'orders/' + order2);
  await clickButton(buyerPage.getByTestId('order-cases'), /Khiếu nại đơn hàng/);
  const cf = buyerPage.getByTestId('complaint-form');
  await cf.locator('select[name=kind]').selectOption('DAMAGED');
  await cf.locator('textarea[name=description]').fill('Bình bị nứt ở miệng khi nhận hàng, có ảnh bằng chứng.');
  await clickButton(cf, /Gửi khiếu nại/);
  const caseRow = await waitFor(async () => (await apiCall('/orders/' + order2 + '/cases', T(buyerS)))[0]);
  R.ok('E02: complaint opened and the order is held open', caseRow?.case_type === 'COMPLAINT' && caseRow.status === 'OPEN', caseRow?.status);
  await shot(buyerPage, 'e02-01-complaint-opened');

  await open(ownerPage, 'seller/cases');
  await clickButton(ownerPage.getByTestId('seller-cases'), /^Phản hồi$/);
  await ownerPage.getByRole('textbox').last().fill('Tôi xác nhận có thể do vận chuyển, đồng ý nhận lại hàng.');
  await clickButton(ownerPage, /Gửi phản hồi/);
  await sleep(800);

  await open(staffPage, 'operations/cases');
  const staffCase = staffPage.locator(`li[data-case-order="${o2.order_number}"]`);
  await staffCase.waitFor({ timeout: 15000 });
  await clickButton(staffCase, /Nhận hồ sơ/);
  await staffCase.getByRole('button', { name: new RegExp(o2.order_number) }).click();
  await staffCase.getByTestId('decision-form').waitFor({ timeout: 15000 });
  await staffCase.getByTestId('decision-form').locator('select[name=decision]').selectOption('REQUIRE_RETURN');
  await staffCase.getByTestId('decision-form').locator('textarea[name=note]').fill('Gửi trả hàng về người bán để kiểm tra, sau đó hoàn tiền.');
  await clickButton(staffCase, /^Quyết định$/);
  const awaiting = await waitFor(async () => { const c = (await apiCall('/orders/' + order2 + '/cases', T(buyerS)))[0]; return c.status === 'AWAITING_RETURN' ? c : null; });
  R.ok('E02: staff require the return', awaiting?.return_status === 'REQUESTED', awaiting?.status);

  await open(buyerPage, 'orders/' + order2);
  await clickButton(buyerPage.getByTestId('order-cases'), /Tôi đã gửi trả hàng/);
  await buyerPage.getByRole('textbox').last().fill('Đã gửi trả qua bưu cục, mã gửi demo 998877.');
  await clickButton(buyerPage, /Xác nhận đã gửi trả/);
  await waitFor(async () => (await apiCall('/orders/' + order2 + '/cases', T(buyerS)))[0].return_status === 'SHIPPED_BACK');
  await open(ownerPage, 'seller/cases');
  await clickButton(ownerPage.getByTestId('seller-cases'), /Đã nhận hàng trả/);
  await ownerPage.getByRole('textbox').last().fill('Đã nhận hàng trả, đúng là bị nứt.');
  await clickButton(ownerPage, /Xác nhận đã nhận hàng trả/);
  await waitFor(async () => (await apiCall('/orders/' + order2 + '/cases', T(buyerS)))[0].return_status === 'RECEIVED');

  await open(staffPage, 'operations/cases');
  const staffCase2 = staffPage.locator(`li[data-case-order="${o2.order_number}"]`);
  const toggle = staffCase2.getByRole('button', { name: new RegExp(o2.order_number) });
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
  await staffCase2.getByTestId('decision-form').waitFor({ timeout: 15000 });
  await staffCase2.getByTestId('decision-form').locator('select[name=decision]').selectOption('ACCEPT_RETURN');
  await staffCase2.getByTestId('decision-form').locator('textarea[name=note]').fill('Hàng trả về hư hỏng đúng như khiếu nại, hoàn tiền toàn bộ.');
  await clickButton(staffCase2, /^Quyết định$/);
  const resolved = await waitFor(async () => { const c = (await apiCall('/orders/' + order2 + '/cases', T(buyerS)))[0]; return c.status === 'RESOLVED' ? c : null; });
  R.ok('E02: staff accept the return and the case closes', resolved?.decision === 'ACCEPT_RETURN', resolved?.status);

  await open(adminPage, 'admin/refunds');
  const refund = adminPage.locator(`li[data-refund-order="${o2.order_number}"]`);
  await refund.waitFor({ timeout: 15000 });
  await clickButton(refund, /Duyệt hoàn tiền/);
  await confirmIfAsked(refund);
  const refunded = await waitFor(async () => { const o = await apiCall('/orders/' + order2, T(buyerS)); return o.status === 'REFUNDED' ? o : null; });
  R.ok('E02: admin approves the refund → order REFUNDED', refunded?.status === 'REFUNDED', refunded?.status);
  R.ok('E02: a wallet-paid refund credits the ORIGINAL wallet exactly once (balance back to before the payment)', (await apiCall('/wallet', T(buyerS))).balance === balanceBefore2 && (await apiCall('/wallet/ledger?source=REFUND', T(buyerS))).length === 1, (await apiCall('/wallet', T(buyerS))).balance + ' vs ' + balanceBefore2);
  await open(buyerPage, 'orders/' + order2);
  await shot(buyerPage, 'e02-02-order-refunded');
  const finalCase = (await apiCall('/orders/' + order2 + '/cases', T(buyerS)))[0];
  R.ok('E02: the case stays closed after the refund', finalCase.status === 'RESOLVED');
  R.ok('E02: the seller owes nothing for the refunded order', !(await apiCall('/seller/payables', T(ownerS))).some((x) => x.order_number === o2.order_number));
  const inbox = await apiCall('/me/notifications?size=50', T(buyerS));
  R.ok('E02: the buyer was notified of the refund', inbox.some((n) => n.kind === 'REFUND_SUCCEEDED'));

  for (const [name, p] of [['owner', ownerPage], ['buyer', buyerPage], ['staff', staffPage], ['admin', adminPage]]) {
    R.ok(`no page errors in the ${name} session`, p.errors.length === 0, p.errors.slice(0, 2).join(' | '));
    const bad = p.apiFailures.filter((f) => !/\/auth\/login|\/me\/seller-application|\/wallet\/topups|\/operations\/orders\/.*\/(events|payment-review)/.test(f));
    R.ok(`no unexpected API failures in the ${name} session`, bad.length === 0, bad.slice(0, 3).join(' | '));
  }
} catch (e) {
  R.ok('journey completed without an exception', false, String(e?.message ?? e).split('\n').slice(0, 4).join(' '));
  let n = 0;
  for (const c of b.contexts()) for (const pg of c.pages()) { n += 1; await shot(pg, 'failure-' + n, true).catch(() => {}); console.log('page ' + n + ': ' + pg.url()); }
} finally {
  writeEvidence('journey-mvp.json', { run, checks: R.checks, finishedAt: new Date().toISOString() });
  await b.close();
  const failed = R.failed;
  console.log(`${R.checks.length - failed}/${R.checks.length} journey-mvp ${failed ? 'FAIL' : 'PASS'}`);
  process.exit(failed ? 1 : 0);
}
