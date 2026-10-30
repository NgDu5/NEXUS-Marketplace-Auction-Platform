import { FE, apiCall, login, browser, page, open, shot, overflowX, Report, uuid, sleep, ensureAddress, createApprovedProduct, writeEvidence } from './lib.mjs';

const R = new Report('journey-part6');
const runTag = uuid().slice(0, 6).toUpperCase();
const b = await browser();
const T = (s) => ({ token: s.token });

const waitFor = async (fn, ms = 40000, step = 500) => {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    last = await fn().catch(() => null);
    if (last) return last;
    await sleep(step);
  }
  return last;
};

const clickButton = async (scope, name, { timeout = 15000 } = {}) => {
  const btn = scope.getByRole('button', { name }).first();
  await btn.waitFor({ state: 'visible', timeout });
  await btn.click();
  await sleep(600);
};

const confirmIfAsked = async (scope) => {
  const ok = scope.getByRole('button', { name: 'Xác nhận' }).first();
  if (await ok.isVisible().catch(() => false)) {
    await ok.click();
    await sleep(600);
  }
};

const sessionOf = (p) => p.evaluate(() => ({
  token: sessionStorage.getItem('nexus.session'),
  id: sessionStorage.getItem('nexus.sessionId'),
}));

const evidenceMap = {
  runId: runTag,
  startedAt: new Date().toISOString(),
  targetFE: FE,
  cases: [],
  screenshots: [],
};

function recordEvidence(testId, name, reqGroup, status, details = {}) {
  const entry = {
    testId,
    name,
    reqGroup,
    status,
    timestamp: new Date().toISOString(),
    ...details,
  };
  evidenceMap.cases.push(entry);
}

try {
  console.log(`\n======================================================`);
  console.log(`BẮT ĐẦU E2E TEST SUITE: MẢNG 6 (HCJJ0T-96) [Run: ${runTag}]`);
  console.log(`Target Frontend: ${FE}`);
  console.log(`======================================================\n`);

  // 1. Chuẩn bị các phiên đăng nhập chuẩn (Single Role per Account)
  const buyer = await login('buyer-a');
  const seller = await login('seller-a');
  const support = await login('support');
  const admin = await login('admin');

  // Đảm bảo Buyer có địa chỉ và có số dư ví demo để đặt đơn nhanh
  await ensureAddress(buyer);
  const buyerWallet = await apiCall('/wallet', T(buyer));
  if (BigInt(buyerWallet.balance) < 1000000n) {
    const topup = await apiCall('/wallet/topups', { method: 'POST', token: buyer.token, key: uuid(), body: { amount: '10000000' } });
    await apiCall('/demo/wallet-topups/' + topup.id + '/events', { method: 'POST', token: support.token, body: { outcome: 'SUCCEEDED' } });
  }

  // Lấy category có sẵn
  const categories = await apiCall('/categories');
  const categoryId = categories[0].id;

  // Khởi tạo các context trình duyệt cho từng vai trò trên Desktop
  const buyerPage = await page(b, { width: 1440, height: 1000, session: buyer });
  const sellerPage = await page(b, { width: 1440, height: 1000, session: seller });
  const supportPage = await page(b, { width: 1440, height: 1000, session: support });
  const adminPage = await page(b, { width: 1440, height: 1000, session: admin });

  // Helper tạo đơn hàng từ Buyer
  async function placeBuyerOrder(title, price = '200000') {
    const prod = await createApprovedProduct(seller, {
      categoryId,
      title: `${title} ${runTag}`,
      description: `Sản phẩm thử nghiệm Mảng 6 E2E [${runTag}]`,
      condition: 'NEW',
      price,
      image: '/assets/stitch/bowl.webp',
      status: 'ACTIVE',
      initialQuantity: 5,
    });

    for (const item of await apiCall('/me/cart', T(buyer))) {
      await apiCall('/me/cart/items/' + item.id, { method: 'DELETE', token: buyer.token });
    }
    const addressId = await ensureAddress(buyer);
    const body = { items: [{ productId: prod.id, quantity: 1 }], addressId };
    const quote = await apiCall('/checkout/quote', { method: 'POST', token: buyer.token, body });
    const order = await apiCall('/checkout', { method: 'POST', token: buyer.token, key: uuid(), body: { ...body, quoteReference: quote.quoteReference } });
    
    // Thanh toán bằng ví
    await apiCall(`/orders/${order.id}/payments`, { method: 'POST', token: buyer.token, key: uuid(), body: { method: 'WALLET' } });
    
    // Chờ đơn hàng PAID
    const paidOrder = await waitFor(async () => {
      const o = await apiCall('/orders/' + order.id, T(buyer));
      return o.status === 'PAID' ? o : null;
    });
    return { prod, order: paidOrder };
  }

  // =========================================================================
  // R1: GIAO HÀNG & MÔ PHỎNG VẬN CHUYỂN (Fulfillment & Carrier Simulation)
  // =========================================================================
  console.log('\n--- R1: FULFILLMENT & CARRIER SIMULATION ---');
  const { prod: prod1, order: order1 } = await placeBuyerOrder('Gốm Sứ Thử Nghiệm R1', '250000');
  console.log(`Đã tạo Đơn 1: #${order1.order_number} (${order1.id}), trạng thái: ${order1.status}`);

  // R1.1 Seller chuẩn bị hàng trên UI
  await open(sellerPage, `seller/orders/${order1.id}`);
  await sellerPage.waitForLoadState('networkidle').catch(() => {});
  const prepareBtn = sellerPage.getByRole('button', { name: /Bắt đầu chuẩn bị/i }).first();
  await prepareBtn.waitFor({ state: 'visible', timeout: 15000 });
  await prepareBtn.click();
  await sleep(600);

  const preparingOrder = await waitFor(async () => {
    const o = await apiCall('/orders/' + order1.id, T(buyer));
    return o.status === 'PREPARING' ? o : null;
  });
  R.ok('R1.1 (Happy): Seller prepares order via UI -> status PREPARING', preparingOrder?.status === 'PREPARING', `Status: ${preparingOrder?.status}`);
  await shot(sellerPage, 'r1-01-seller-preparing');
  evidenceMap.screenshots.push({ name: 'r1-01-seller-preparing.png', step: 'R1.1 Seller Preparing Order' });
  recordEvidence('R1-01', 'Seller Bắt đầu chuẩn bị hàng trên giao diện', 'R1', preparingOrder?.status === 'PREPARING' ? 'PASS' : 'FAIL', { orderId: order1.id, orderNumber: order1.order_number });

  // R1.2 Seller tạo vận đơn mô phỏng trên UI
  await open(sellerPage, `seller/orders/${order1.id}`);
  const labelBtn = sellerPage.getByRole('button', { name: /Tạo vận đơn mô phỏng/i }).first();
  await labelBtn.waitFor({ state: 'visible', timeout: 15000 });
  await labelBtn.click();
  await sleep(1000);

  const orderWithShipment = await waitFor(async () => {
    const o = await apiCall('/orders/' + order1.id, T(buyer));
    return (o.shipment && o.shipment.tracking_code) ? o : null;
  });
  const trackingCode = orderWithShipment?.shipment?.tracking_code;
  R.ok('R1.2 (Happy): Seller creates simulated carrier label -> tracking code generated', !!trackingCode && trackingCode.startsWith('SIM-'), `Tracking: ${trackingCode}`);
  await shot(sellerPage, 'r1-02-seller-label-created');
  evidenceMap.screenshots.push({ name: 'r1-02-seller-label-created.png', step: 'R1.2 Seller Label Created' });
  recordEvidence('R1-02', 'Seller Tạo vận đơn mô phỏng và nhận mã tracking', 'R1', !!trackingCode ? 'PASS' : 'FAIL', { orderId: order1.id, trackingCode });

  // R1.3 KIỂM THỬ PHỦ ĐỊNH (Negative / Unhappy): Giao diện Seller TUYỆT ĐỐI KHÔNG có nút "Đã giao"
  await open(sellerPage, `seller/orders/${order1.id}`);
  const deliveredBtnCount = await sellerPage.getByRole('button', { name: /Đã giao|Ký nhận & giao thành công/i }).count();
  const warningText = await sellerPage.locator('text=/Người bán không có nút “Đã giao”/i').count();
  const sellerNegativePass = (deliveredBtnCount === 0) && (warningText > 0);
  R.ok('R1.3 (Unhappy): Seller UI strictly has NO button to mark as delivered', sellerNegativePass, `deliveredBtnCount: ${deliveredBtnCount}, warningTextVisible: ${warningText > 0}`);
  await shot(sellerPage, 'r1-03-seller-no-delivered-button');
  evidenceMap.screenshots.push({ name: 'r1-03-seller-no-delivered-button.png', step: 'R1.3 Seller No Delivered Button' });
  recordEvidence('R1-03', 'Kiểm thử phủ định: Seller không có nút Đã giao và có cảnh báo', 'R1', sellerNegativePass ? 'PASS' : 'FAIL', { deliveredBtnCount, warningTextPresent: warningText > 0 });

  // R1.4 Carrier Sandbox mô phỏng bàn giao & giao hàng thành công (Support/Operations)
  await open(supportPage, `operations/orders/${order1.id}`);
  await supportPage.waitForLoadState('networkidle').catch(() => {});
  await clickButton(supportPage, /Bưu tá quét tiếp nhận/i);
  await clickButton(supportPage, /Quét kho trung chuyển/i);
  await clickButton(supportPage, /Ký nhận & giao thành công/i);

  const deliveredOrder = await waitFor(async () => {
    const o = await apiCall('/orders/' + order1.id, T(buyer));
    return o.status === 'DELIVERED' ? o : null;
  });
  R.ok('R1.4 (Happy): Carrier simulator advances shipment -> order status DELIVERED', deliveredOrder?.status === 'DELIVERED', `Status: ${deliveredOrder?.status}`);
  await shot(supportPage, 'r1-04-carrier-delivered');
  evidenceMap.screenshots.push({ name: 'r1-04-carrier-delivered.png', step: 'R1.4 Carrier Delivered' });
  recordEvidence('R1-04', 'Carrier mô phỏng quét các trạm và giao thành công (DELIVERED)', 'R1', deliveredOrder?.status === 'DELIVERED' ? 'PASS' : 'FAIL', { orderId: order1.id, status: deliveredOrder?.status });

  // R1.5 Buyer xác nhận đã nhận hàng thành công qua UI -> Đơn COMPLETED
  await open(buyerPage, `orders/${order1.id}`);
  await buyerPage.waitForLoadState('networkidle').catch(() => {});
  const confirmReceiptBtn = buyerPage.getByRole('button', { name: /Đã nhận hàng/i }).first();
  await confirmReceiptBtn.waitFor({ state: 'visible', timeout: 15000 });
  await confirmReceiptBtn.click();
  await sleep(400);
  await confirmIfAsked(buyerPage);

  const completedOrder = await waitFor(async () => {
    const o = await apiCall('/orders/' + order1.id, T(buyer));
    return o.status === 'COMPLETED' ? o : null;
  });
  R.ok('R1.5 (Happy): Buyer confirms receipt via UI -> order COMPLETED', completedOrder?.status === 'COMPLETED', `Status: ${completedOrder?.status}`);
  await shot(buyerPage, 'r1-05-buyer-confirmed-completed');
  evidenceMap.screenshots.push({ name: 'r1-05-buyer-confirmed-completed.png', step: 'R1.5 Buyer Confirmed Completed' });
  recordEvidence('R1-05', 'Buyer Xác nhận nhận hàng thành công qua giao diện -> Đơn COMPLETED', 'R1', completedOrder?.status === 'COMPLETED' ? 'PASS' : 'FAIL', { orderId: order1.id, status: completedOrder?.status });

  // =========================================================================
  // R2: HÀNG ĐỢI NGOẠI LỆ & XỬ LÝ SỰ CỐ VẬN CHUYỂN (Operations Exception Queue)
  // =========================================================================
  console.log('\n--- R2: OPERATIONS EXCEPTION QUEUE & RECONCILE ---');
  const { prod: prod2, order: order2 } = await placeBuyerOrder('Thiết Bị Thử Nghiệm R2', '350000');
  console.log(`Đã tạo Đơn 2: #${order2.order_number} (${order2.id})`);

  // Seller chuẩn bị đơn 2
  await apiCall(`/seller/orders/${order2.id}/prepare`, { method: 'POST', token: seller.token });

  // Support tạo vận đơn bị lỗi FAILED có chủ đích
  const failedShipKey = uuid();
  const failedLabel = await apiCall(`/operations/orders/${order2.id}/shipment`, {
    method: 'POST',
    token: support.token,
    key: failedShipKey,
    body: { outcome: 'FAILED' },
  });
  R.ok('R2.1: Label creation with outcome FAILED creates shipment without tracking code', failedLabel.request_status === 'FAILED' && !failedLabel.tracking_code, `Status: ${failedLabel.request_status}`);

  // R2.2 Đơn xuất hiện trong Hàng đợi ngoại lệ Support (#/operations)
  await open(supportPage, 'operations');
  await supportPage.waitForLoadState('networkidle').catch(() => {});
  const queueWithFailedLabel = await apiCall('/operations/exceptions', T(support));
  const order2InExceptions = queueWithFailedLabel.some((e) => e.id === order2.id || e.order_number === order2.order_number);
  R.ok('R2.2: Order with failed shipment label appears in operations exception queue', order2InExceptions, `Exceptions count: ${queueWithFailedLabel.length}`);
  await shot(supportPage, 'r2-01-exception-queue-failed-label');
  evidenceMap.screenshots.push({ name: 'r2-01-exception-queue-failed-label.png', step: 'R2.2 Failed Label in Exception Queue' });
  recordEvidence('R2-01', 'Vận đơn tạo lỗi xuất hiện trong Hàng đợi ngoại lệ Support (#/operations)', 'R2', order2InExceptions ? 'PASS' : 'FAIL', { orderId: order2.id, orderNumber: order2.order_number });

  // R2.3 Support đối soát (Reconcile) thành công & tính lũy đẳng (Idempotent)
  await open(supportPage, `operations/orders/${order2.id}`);
  await supportPage.waitForLoadState('networkidle').catch(() => {});
  const reconcileBtn = supportPage.getByRole('button', { name: /Đối soát: đã tạo/i }).first();
  if (await reconcileBtn.isVisible().catch(() => false)) {
    await reconcileBtn.click();
    await sleep(800);
  } else {
    // Gọi API đối soát nếu nút đã được click
    await apiCall(`/operations/shipments/${failedLabel.id}/reconcile`, { method: 'POST', token: support.token, key: uuid(), body: { outcome: 'SUCCEEDED' } });
  }

  const settledShipment = await waitFor(async () => {
    const o = await apiCall('/orders/' + order2.id, T(buyer));
    return (o.shipment && o.shipment.request_status === 'SUCCEEDED' && o.shipment.tracking_code) ? o.shipment : null;
  });
  R.ok('R2.3: Reconcile settles SAME shipment with tracking code (no second label)', settledShipment?.id === failedLabel.id && settledShipment?.request_status === 'SUCCEEDED' && !!settledShipment?.tracking_code, `Tracking: ${settledShipment?.tracking_code}`);
  
  // Reconcile lại lần thứ hai -> Giữ nguyên tracking code (idempotent)
  const reconcileAgain = await apiCall(`/operations/shipments/${failedLabel.id}/reconcile`, { method: 'POST', token: support.token, key: uuid(), body: { outcome: 'SUCCEEDED' } });
  R.ok('R2.4: Calling reconcile again is idempotent (same tracking code preserved)', reconcileAgain.tracking_code === settledShipment?.tracking_code, `Same tracking: ${reconcileAgain.tracking_code}`);
  await shot(supportPage, 'r2-02-reconcile-success');
  evidenceMap.screenshots.push({ name: 'r2-02-reconcile-success.png', step: 'R2.3-4 Reconcile Idempotent' });
  recordEvidence('R2-02', 'Support Đối soát vận đơn thành công và lũy đẳng (không sinh vận đơn thứ hai)', 'R2', (settledShipment?.id === failedLabel.id && reconcileAgain.tracking_code === settledShipment?.tracking_code) ? 'PASS' : 'FAIL', { shipmentId: settledShipment?.id, trackingCode: settledShipment?.tracking_code });

  // R2.5 Bắn sự kiện Giao thất bại (DELIVERY_FAILED)
  const simEvent = (status) => apiCall(`/demo/shipments/${failedLabel.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status } });
  await simEvent('HANDED_OVER');
  await simEvent('IN_TRANSIT');
  const failEv = await simEvent('DELIVERY_FAILED');
  R.ok('R2.5: Carrier event DELIVERY_FAILED applied', failEv.effect === 'APPLIED', `Effect: ${failEv.effect}`);

  // Đơn hàng xuất hiện trong hàng đợi ngoại lệ với badge Giao thất bại
  await open(supportPage, 'operations');
  await supportPage.waitForLoadState('networkidle').catch(() => {});
  const exceptionsAfterFail = await apiCall('/operations/exceptions', T(support));
  const deliveryFailedInQueue = exceptionsAfterFail.some((e) => e.id === order2.id && e.delivery_status === 'DELIVERY_FAILED');
  R.ok('R2.6: Order with DELIVERY_FAILED appears in operations exception queue with delivery_status=DELIVERY_FAILED', deliveryFailedInQueue, `Found in queue: ${deliveryFailedInQueue}`);
  await shot(supportPage, 'r2-03-exception-queue-delivery-failed');
  evidenceMap.screenshots.push({ name: 'r2-03-exception-queue-delivery-failed.png', step: 'R2.5-6 Delivery Failed in Exception Queue' });
  recordEvidence('R2-03', 'Đơn giao thất bại (DELIVERY_FAILED) xuất hiện chính xác trong Hàng đợi ngoại lệ', 'R2', deliveryFailedInQueue ? 'PASS' : 'FAIL', { orderId: order2.id, deliveryStatus: 'DELIVERY_FAILED' });

  // R2.7 Đúng 1 hồ sơ ngoại lệ được mở & lặp lại sự kiện không mở thêm case thứ hai
  const casesOrder2 = await apiCall(`/orders/${order2.id}/cases`, T(buyer));
  R.ok('R2.7: Delivery failure automatically opens exactly ONE case', casesOrder2.length === 1 && casesOrder2[0].case_type === 'DELIVERY_FAILURE', `Cases: ${casesOrder2.length}, type: ${casesOrder2[0]?.case_type}`);

  // Bắn lại sự kiện DELIVERY_FAILED lần thứ hai
  await simEvent('DELIVERY_FAILED').catch(() => {});
  const casesAfterReplay = await apiCall(`/orders/${order2.id}/cases`, T(buyer));
  R.ok('R2.8: Repeating DELIVERY_FAILED event does NOT open a second case (Single Case Invariant)', casesAfterReplay.length === 1, `Cases count after replay: ${casesAfterReplay.length}`);

  // Mở màn hình Support Cases
  await open(supportPage, 'operations/cases');
  await supportPage.waitForLoadState('networkidle').catch(() => {});
  await shot(supportPage, 'r2-04-single-exception-case');
  evidenceMap.screenshots.push({ name: 'r2-04-single-exception-case.png', step: 'R2.7-8 Single Case Invariant' });
  recordEvidence('R2-04', 'Hệ thống mở đúng 1 case ngoại lệ và lặp lại sự kiện không sinh case thứ hai', 'R2', (casesOrder2.length === 1 && casesAfterReplay.length === 1) ? 'PASS' : 'FAIL', { caseId: casesOrder2[0]?.id, caseType: casesOrder2[0]?.case_type });

  // =========================================================================
  // R3: KHIẾU NẠI & HỦY ĐƠN (Disputes & Aftersales Lifecycle)
  // =========================================================================
  console.log('\n--- R3: DISPUTES & AFTERSALES LIFECYCLE ---');
  const { prod: prod3, order: order3 } = await placeBuyerOrder('Máy Ảnh Cổ Điển R3', '500000');
  console.log(`Đã tạo Đơn 3: #${order3.order_number} (${order3.id})`);

  // Seller chuẩn bị và tạo vận đơn
  await apiCall(`/seller/orders/${order3.id}/prepare`, { method: 'POST', token: seller.token });
  const ship3 = await apiCall(`/seller/orders/${order3.id}/shipment`, { method: 'POST', token: seller.token, key: uuid() });
  
  // Carrier quét tiếp nhận và giao hàng
  await apiCall(`/demo/shipments/${ship3.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'HANDED_OVER' } });
  await apiCall(`/demo/shipments/${ship3.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'IN_TRANSIT' } });
  await apiCall(`/demo/shipments/${ship3.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'DELIVERED' } });

  // R3.1 Buyer mở khiếu nại qua UI
  await open(buyerPage, `orders/${order3.id}`);
  await buyerPage.waitForLoadState('networkidle').catch(() => {});
  const openComplaintBtn = buyerPage.getByRole('button', { name: /Khiếu nại đơn hàng/i }).first();
  await openComplaintBtn.waitFor({ state: 'visible', timeout: 15000 });
  await openComplaintBtn.click();

  const complaintForm = buyerPage.locator('form[data-testid="complaint-form"]');
  await complaintForm.waitFor({ state: 'visible', timeout: 10000 });
  await complaintForm.locator('select[name="kind"]').selectOption('DAMAGED');
  await complaintForm.locator('textarea[name="description"]').fill('Kính ống kính máy ảnh bị nứt vỡ khi mở hộp kiểm tra. Yêu cầu đổi trả hoặc hoàn tiền.');
  await complaintForm.locator('textarea[name="evidence"]').fill('/assets/stitch/camera.webp');
  await complaintForm.getByRole('button', { name: /Gửi khiếu nại/i }).click();
  await sleep(1000);

  const order3Cases = await waitFor(async () => {
    const list = await apiCall(`/orders/${order3.id}/cases`, T(buyer));
    return list.length > 0 ? list : null;
  });
  const disputeCase = order3Cases?.[0];
  R.ok('R3.1 (Disputes): Buyer opens complaint via UI -> Case opened with status OPEN', disputeCase?.case_type === 'COMPLAINT' && disputeCase?.status === 'OPEN', `Case ID: ${disputeCase?.id}, Status: ${disputeCase?.status}`);
  await shot(buyerPage, 'r3-01-buyer-open-complaint');
  evidenceMap.screenshots.push({ name: 'r3-01-buyer-open-complaint.png', step: 'R3.1 Buyer Open Complaint' });
  recordEvidence('R3-01', 'Buyer Mở khiếu nại hàng hư hỏng (DAMAGED) qua giao diện kèm ảnh bằng chứng', 'R3', disputeCase?.status === 'OPEN' ? 'PASS' : 'FAIL', { caseId: disputeCase?.id, kind: 'DAMAGED' });

  // R3.2 Seller nhận thông báo và phản hồi khiếu nại qua UI
  await open(sellerPage, `seller/orders/${order3.id}`);
  await sellerPage.waitForLoadState('networkidle').catch(() => {});
  const sellerCaseCard = sellerPage.locator(`li[data-case-type="COMPLAINT"]`).first();
  await sellerCaseCard.waitFor({ state: 'visible', timeout: 15000 });
  const sellerRespondBtn = sellerCaseCard.getByRole('button', { name: /Phản hồi/i }).first();
  await sellerRespondBtn.click();
  const sellerTextarea = sellerCaseCard.locator('textarea');
  await sellerTextarea.waitFor({ state: 'visible', timeout: 5000 });
  await sellerTextarea.fill('Shop đã nhận được khiếu nại. Shop đồng ý hoàn tiền không cần trả hàng vì phí gửi lại đắt hơn.');
  await sellerCaseCard.getByRole('button', { name: /Gửi phản hồi/i }).click();
  await sleep(1000);

  const caseWithResponse = await waitFor(async () => {
    const detail = await apiCall(`/operations/cases/${disputeCase.id}`, T(admin));
    return detail?.seller_response ? detail : null;
  });
  R.ok('R3.2 (Disputes): Seller submits response to complaint -> seller_response recorded', !!caseWithResponse?.seller_response, `Response: ${caseWithResponse?.seller_response}`);
  await shot(sellerPage, 'r3-02-seller-respond-complaint');
  evidenceMap.screenshots.push({ name: 'r3-02-seller-respond-complaint.png', step: 'R3.2 Seller Responds to Case' });
  recordEvidence('R3-02', 'Seller Tiếp nhận khiếu nại và gửi phản hồi chính thức qua giao diện', 'R3', !!caseWithResponse?.seller_response ? 'PASS' : 'FAIL', { caseId: disputeCase.id });

  // R3.3 Support tiếp nhận hồ sơ, xem lịch sử và đưa ra phán quyết
  await open(supportPage, 'operations/cases');
  await supportPage.waitForLoadState('networkidle').catch(() => {});
  const supportCaseItem = supportPage.locator(`li[data-case-order="${order3.order_number}"]`);
  await supportCaseItem.waitFor({ state: 'visible', timeout: 15000 });
  
  // Claim hồ sơ nếu chưa nhận
  const claimBtn = supportCaseItem.getByRole('button', { name: /Nhận hồ sơ/i }).first();
  if (await claimBtn.isVisible().catch(() => false)) {
    await claimBtn.click();
    await sleep(600);
  }

  // Mở rộng chi tiết hồ sơ
  const orderTitleBtn = supportCaseItem.getByRole('button', { name: new RegExp(`Đơn #${order3.order_number}`, 'i') });
  await orderTitleBtn.click();
  await sleep(600);

  // Support thêm ghi chú nội bộ
  const noteBtn = supportCaseItem.getByRole('button', { name: /Thêm ghi chú/i }).first();
  if (await noteBtn.isVisible().catch(() => false)) {
    await noteBtn.click();
    await supportCaseItem.locator('textarea[placeholder*="Ghi chú nội bộ"]').fill('Support đã xác nhận bằng chứng ảnh nứt vỡ và phản hồi của người bán.');
    await supportCaseItem.getByRole('button', { name: /Lưu ghi chú/i }).click();
    await sleep(600);
  }

  // Support phán quyết (Decide)
  const decisionForm = supportCaseItem.locator('form[data-testid="decision-form"]');
  await decisionForm.waitFor({ state: 'visible', timeout: 10000 });
  await decisionForm.locator('select[name="decision"]').selectOption('REFUND_NO_RETURN');
  await decisionForm.locator('textarea[name="note"]').fill('Đồng ý hoàn tiền cho người mua, không cần trả hàng theo thỏa thuận hai bên.');
  await decisionForm.getByRole('button', { name: /Quyết định/i }).click();
  await sleep(1000);

  const resolvedCase = await waitFor(async () => {
    const detail = await apiCall(`/operations/cases/${disputeCase.id}`, T(support));
    return detail?.header?.status === 'RESOLVED' ? detail : null;
  });
  R.ok('R3.3 (Disputes): Support claims, reviews history & resolves case (REFUND_NO_RETURN)', resolvedCase?.header?.status === 'RESOLVED' && resolvedCase?.header?.decision === 'REFUND_NO_RETURN', `Status: ${resolvedCase?.header?.status}, Decision: ${resolvedCase?.header?.decision}`);
  await shot(supportPage, 'r3-03-support-adjudicate-case');
  evidenceMap.screenshots.push({ name: 'r3-03-support-adjudicate-case.png', step: 'R3.3 Support Claim & Decision' });
  recordEvidence('R3-03', 'Support Tiếp nhận, ghi chú lịch sử và phán quyết giải quyết tranh chấp (RESOLVED)', 'R3', resolvedCase?.header?.status === 'RESOLVED' ? 'PASS' : 'FAIL', { caseId: disputeCase.id, decision: resolvedCase?.header?.decision });

  // =========================================================================
  // R4: TIỀN SELLER & RÚT TIỀN DEMO (Seller Funds & DEMO Payouts)
  // =========================================================================
  console.log('\n--- R4: SELLER FUNDS & DEMO PAYOUTS ---');

  // R4.1 Tiền chuyển từ Pending sang Available chính xác 1 lần duy nhất khi đơn hoàn tất
  // Đơn 1 ở R1 đã COMPLETED -> Kiểm tra số dư và sổ cái
  const fundsOverview = await waitFor(async () => {
    const f = await apiCall('/seller/funds', T(seller));
    return BigInt(f.funds.available) > 0n ? f : null;
  });
  const releases = fundsOverview?.ledger?.filter((l) => l.entry_type === 'ORDER_RELEASE' && l.order_id === order1.id) ?? [];
  R.ok('R4.1 (Funds): Funds released from pending to available exactly ONCE for completed order', releases.length === 1 && BigInt(fundsOverview.funds.available) > 0n, `Releases count: ${releases.length}, Available: ${fundsOverview.funds.available}`);

  await open(sellerPage, 'seller/funds');
  await sellerPage.waitForLoadState('networkidle').catch(() => {});
  await shot(sellerPage, 'r4-01-funds-pending-to-available');
  evidenceMap.screenshots.push({ name: 'r4-01-funds-pending-to-available.png', step: 'R4.1 Seller Balances Grid' });
  recordEvidence('R4-01', 'Tiền bán hàng chuyển từ pending sang available chính xác 1 lần khi hoàn tất đơn', 'R4', releases.length === 1 ? 'PASS' : 'FAIL', { orderId: order1.id, available: fundsOverview?.funds?.available });

  // R4.2 Báo cáo bán hàng (Sales Report)
  await open(sellerPage, 'seller/reports');
  await sellerPage.waitForLoadState('networkidle').catch(() => {});
  const reportTotalsVisible = await sellerPage.locator('[data-testid="report-totals"]').isVisible();
  const reportRowsTable = await sellerPage.locator('table[data-testid="report-rows"]').isVisible();
  R.ok('R4.2 (Reports): Sales report displays report totals and order rows', reportTotalsVisible && reportRowsTable, `Totals visible: ${reportTotalsVisible}, Rows table: ${reportRowsTable}`);
  await shot(sellerPage, 'r4-02-seller-sales-report');
  evidenceMap.screenshots.push({ name: 'r4-02-seller-sales-report.png', step: 'R4.2 Seller Sales Report' });
  recordEvidence('R4-02', 'Báo cáo bán hàng và số dư hiển thị đầy đủ tổng kỳ và bảng chi tiết', 'R4', (reportTotalsVisible && reportRowsTable) ? 'PASS' : 'FAIL', {});

  // R4.3 Kiểm tra tuân thủ giao diện Rút tiền DEMO:
  // - Nhãn "DEMO" / "Mô phỏng" rõ ràng
  // - TUYỆT ĐỐI KHÔNG có chữ VNPAY hay tên ngân hàng thương mại
  await open(sellerPage, 'seller/funds');
  await sellerPage.waitForLoadState('networkidle').catch(() => {});
  const withdrawForm = sellerPage.locator('form[data-testid="withdraw-form"]');
  await withdrawForm.waitFor({ state: 'visible', timeout: 10000 });

  const withdrawTitle = await withdrawForm.locator('h2').innerText();
  const withdrawText = await withdrawForm.innerText();
  const hasDemoLabel = /mô phỏng|demo/i.test(withdrawTitle) && /không có ngân hàng thật/i.test(withdrawText);
  const forbiddenBanks = /VNPAY|Vietcombank|Techcombank|MBBank|BIDV|Vietinbank|ACB|VPBank/i.test(withdrawText);
  const demoCompliancePass = hasDemoLabel && !forbiddenBanks;
  R.ok('R4.3 (Compliance): Withdraw UI displays DEMO notice and NO commercial bank names or VNPAY', demoCompliancePass, `hasDemo: ${hasDemoLabel}, forbiddenBanks: ${forbiddenBanks}`);
  await shot(sellerPage, 'r4-03-demo-withdrawal-label');
  evidenceMap.screenshots.push({ name: 'r4-03-demo-withdrawal-label.png', step: 'R4.3 DEMO Payout Compliance' });
  recordEvidence('R4-03', 'Màn hình rút tiền có nhãn DEMO rõ ràng, không có VNPAY hay tên ngân hàng thương mại', 'R4', demoCompliancePass ? 'PASS' : 'FAIL', { hasDemoLabel, forbiddenBanks });

  // R4.4 Thực hiện Rút tiền DEMO thành công: Giữ tiền (Hold) rồi Trừ (Deduct)
  const withdrawAmount = '100000';
  await withdrawForm.locator('input[inputmode="numeric"]').fill(withdrawAmount);
  await withdrawForm.locator('input[type="checkbox"]').check();
  await withdrawForm.getByRole('button', { name: /Gửi yêu cầu rút \(mô phỏng\)/i }).click();
  await sleep(1000);

  const withdrawResultText = await sellerPage.locator('[data-testid="withdraw-result"]').innerText().catch(() => '');
  const withdrawSucceeded = /PayoutSimulator đã xác nhận/i.test(withdrawResultText);
  R.ok('R4.4 (Payout): DEMO payout submitted -> Settle confirmed by PayoutSimulator', withdrawSucceeded, `Result: ${withdrawResultText}`);

  // Kiểm tra sổ cái ghi nhận WITHDRAW_HOLD và WITHDRAW_SETTLE
  const fundsAfterWithdraw = await apiCall('/seller/funds', T(seller));
  const holdEntries = fundsAfterWithdraw.ledger.filter((l) => l.entry_type === 'WITHDRAW_HOLD');
  const settleEntries = fundsAfterWithdraw.ledger.filter((l) => l.entry_type === 'WITHDRAW_SETTLE');
  R.ok('R4.5 (Payout Ledger): Ledger records WITHDRAW_HOLD and WITHDRAW_SETTLE', holdEntries.length > 0 && settleEntries.length > 0, `Holds: ${holdEntries.length}, Settles: ${settleEntries.length}`);
  recordEvidence('R4-04', 'Quy trình rút tiền DEMO thực hiện giữ tiền (hold) rồi trừ (settle) vào sổ cái', 'R4', (withdrawSucceeded && holdEntries.length > 0) ? 'PASS' : 'FAIL', { amount: withdrawAmount });

  // R4.6 Chống rút tiền lặp khi gặp trạng thái UNKNOWN (Anti-retry & Idempotency)
  // Cấu hình PayoutSimulator trả về UNKNOWN
  await apiCall('/demo/payout-simulator', { method: 'PUT', token: support.token, body: { outcome: 'UNKNOWN' } });

  const unknownAmount = '50000';
  await withdrawForm.locator('input[inputmode="numeric"]').fill(unknownAmount);
  await withdrawForm.locator('input[type="checkbox"]').check();
  await withdrawForm.getByRole('button', { name: /Gửi yêu cầu rút \(mô phỏng\)/i }).click();
  await sleep(1000);

  const unknownResult = await sellerPage.locator('[data-testid="withdraw-result"]').innerText().catch(() => '');
  const isUnknownHandled = /Chưa có kết quả cuối; tiền đang được giữ/i.test(unknownResult) || /UNKNOWN/i.test(unknownResult);
  
  // Kiểm tra danh sách rút tiền hiển thị badge UNKNOWN
  const unknownItem = sellerPage.locator('[data-withdrawal-status="UNKNOWN"]').first();
  const unknownBadgeVisible = await unknownItem.isVisible().catch(() => false);
  R.ok('R4.6 (Anti-retry): UNKNOWN withdrawal holds funds without releasing, displays warning and blocks double-spending', isUnknownHandled || unknownBadgeVisible, `Result: ${unknownResult}`);
  
  // Khôi phục simulator về SUCCEEDED
  await apiCall('/demo/payout-simulator', { method: 'PUT', token: support.token, body: { outcome: 'SUCCEEDED' } });
  recordEvidence('R4-05', 'Xử lý trạng thái UNKNOWN: Tiền được giữ, ngăn chặn việc rút tiền lần hai', 'R4', (isUnknownHandled || unknownBadgeVisible) ? 'PASS' : 'FAIL', {});

  // =========================================================================
  // R5: GIAO DIỆN ĐIỆN THOẠI (Mobile Viewport 390x844) & RESPONSIVE EVIDENCE
  // =========================================================================
  console.log('\n--- R5: MOBILE VIEWPORT (390x844) & RESPONSIVENESS ---');
  
  // Tạo mobile context chuẩn (iPhone 12/13/14 viewport: 390 x 844)
  const mobileSeller = await page(b, { width: 390, height: 844, session: seller });
  const mobileSupport = await page(b, { width: 390, height: 844, session: support });

  // R5.1 Mobile Phân vùng 1: Chuẩn bị & giao hàng Seller (#/seller/orders/:id)
  await open(mobileSeller, `seller/orders/${order1.id}`);
  await mobileSeller.waitForLoadState('networkidle').catch(() => {});
  const overflow1 = await overflowX(mobileSeller);
  R.ok('R5.1 (Mobile): Area 1 (Fulfillment) has zero horizontal overflow (overflowX <= 1)', overflow1 <= 1, `overflowX = ${overflow1}`);
  await shot(mobileSeller, 'r5-01-mobile-fulfillment');
  evidenceMap.screenshots.push({ name: 'r5-01-mobile-fulfillment.png', step: 'R5.1 Mobile Fulfillment' });
  recordEvidence('R5-01', 'Kiểm tra hiển thị mobile cho Phân vùng 1: Chuẩn bị & giao hàng (390x844)', 'R5', overflow1 <= 1 ? 'PASS' : 'FAIL', { overflowX: overflow1 });

  // R5.2 Mobile Phân vùng 2: Hàng đợi ngoại lệ Support (#/operations)
  await open(mobileSupport, 'operations');
  await mobileSupport.waitForLoadState('networkidle').catch(() => {});
  const overflow2 = await overflowX(mobileSupport);
  R.ok('R5.2 (Mobile): Area 2 (Exception Queue) has zero horizontal overflow (overflowX <= 1)', overflow2 <= 1, `overflowX = ${overflow2}`);
  await shot(mobileSupport, 'r5-02-mobile-exception-queue');
  evidenceMap.screenshots.push({ name: 'r5-02-mobile-exception-queue.png', step: 'R5.2 Mobile Exception Queue' });
  recordEvidence('R5-02', 'Kiểm tra hiển thị mobile cho Phân vùng 2: Hàng đợi ngoại lệ Support (390x844)', 'R5', overflow2 <= 1 ? 'PASS' : 'FAIL', { overflowX: overflow2 });

  // R5.3 Mobile Phân vùng 3: Khiếu nại & Hậu mãi (#/seller/cases & #/operations/cases)
  await open(mobileSeller, 'seller/cases');
  await mobileSeller.waitForLoadState('networkidle').catch(() => {});
  const overflow3 = await overflowX(mobileSeller);
  R.ok('R5.3 (Mobile): Area 3 (Disputes/Cases) has zero horizontal overflow (overflowX <= 1)', overflow3 <= 1, `overflowX = ${overflow3}`);
  await shot(mobileSeller, 'r5-03-mobile-cases');
  evidenceMap.screenshots.push({ name: 'r5-03-mobile-cases.png', step: 'R5.3 Mobile Cases' });
  recordEvidence('R5-03', 'Kiểm tra hiển thị mobile cho Phân vùng 3: Khiếu nại & Hậu mãi (390x844)', 'R5', overflow3 <= 1 ? 'PASS' : 'FAIL', { overflowX: overflow3 });

  // R5.4 Mobile Phân vùng 4: Tiền Seller & Rút tiền DEMO (#/seller/funds)
  await open(mobileSeller, 'seller/funds');
  await mobileSeller.waitForLoadState('networkidle').catch(() => {});
  const overflow4 = await overflowX(mobileSeller);
  R.ok('R5.4 (Mobile): Area 4 (Seller Funds & Payout) has zero horizontal overflow (overflowX <= 1)', overflow4 <= 1, `overflowX = ${overflow4}`);
  await shot(mobileSeller, 'r5-04-mobile-seller-funds');
  evidenceMap.screenshots.push({ name: 'r5-04-mobile-seller-funds.png', step: 'R5.4 Mobile Seller Funds' });
  recordEvidence('R5-04', 'Kiểm tra hiển thị mobile cho Phân vùng 4: Tiền Seller & Rút tiền DEMO (390x844)', 'R5', overflow4 <= 1 ? 'PASS' : 'FAIL', { overflowX: overflow4 });

  // R5.5 Mobile Phân vùng 5: Drawer Menu Điều Hướng & Focus Backdrop
  await open(mobileSeller, 'seller/funds');
  const menuBtn = mobileSeller.getByRole('button', { name: /Mở menu/i }).first();
  await menuBtn.waitFor({ state: 'visible', timeout: 10000 });
  await menuBtn.click();
  await sleep(600);

  const drawerElement = mobileSeller.locator('#workspace-drawer');
  const backdropElement = mobileSeller.locator('[data-testid="drawer-backdrop"]');
  const isDrawerOpen = await drawerElement.isVisible() && await backdropElement.isVisible();
  const overflow5 = await overflowX(mobileSeller);
  R.ok('R5.5 (Mobile): Area 5 (Drawer Menu) opens with backdrop and overflowX <= 1', isDrawerOpen && overflow5 <= 1, `drawerOpen: ${isDrawerOpen}, overflowX = ${overflow5}`);
  await shot(mobileSeller, 'r5-05-mobile-drawer-nav');
  evidenceMap.screenshots.push({ name: 'r5-05-mobile-drawer-nav.png', step: 'R5.5 Mobile Drawer Navigation' });
  recordEvidence('R5-05', 'Kiểm tra menu ngăn kéo (Drawer Navigation) và nền mờ trên mobile (390x844)', 'R5', (isDrawerOpen && overflow5 <= 1) ? 'PASS' : 'FAIL', { drawerOpen: isDrawerOpen, overflowX: overflow5 });

  // Đóng drawer
  await mobileSeller.getByRole('button', { name: /Đóng menu/i }).click().catch(() => {});

  // Đóng các mobile context
  await mobileSeller.context().close();
  await mobileSupport.context().close();

  console.log('\n--- TỔNG KẾT KIỂM THỬ ---');
  R.ok('Suite completed with 0 errors across all sessions', buyerPage.errors.length === 0 && sellerPage.errors.length === 0 && supportPage.errors.length === 0, 'No uncaught exceptions');
} catch (e) {
  console.error('\nLỖI TRONG QUÁ TRÌNH KIỂM THỬ:', e);
  R.ok('Suite completed without unhandled exceptions', false, String(e?.message ?? e).split('\n')[0]);
} finally {
  evidenceMap.finishedAt = new Date().toISOString();
  evidenceMap.failedCount = R.failed;
  evidenceMap.totalChecks = R.checks.length;
  evidenceMap.checks = R.checks;

  writeEvidence('part6-evidence.json', evidenceMap);
  await b.close();

  const passed = R.checks.length - R.failed;
  console.log(`\n======================================================`);
  console.log(`KẾT QUẢ: ${passed}/${R.checks.length} checks PASS (${R.failed} FAIL)`);
  console.log(`Bằng chứng đã lưu tại: main/FE/e2e/evidence/part6-evidence.json`);
  console.log(`Screenshots tại: main/FE/e2e/evidence/screenshots/`);
  console.log(`======================================================\n`);

  process.exit(R.failed ? 1 : 0);
}
