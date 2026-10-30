import { FE, apiCall, login, browser, page, open, Report, uuid, sleep, ensureAddress, createApprovedProduct } from './lib.mjs';

const R = new Report('challenger-part6');
const runTag = 'CHAL-' + uuid().slice(0, 6).toUpperCase();
const b = await browser();
const T = (s) => ({ token: s.token });

const waitFor = async (fn, ms = 30000, step = 500) => {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    last = await fn().catch(() => null);
    if (last) return last;
    await sleep(step);
  }
  return last;
};

const results = {
  runId: runTag,
  startedAt: new Date().toISOString(),
  challenges: [],
  verdict: 'PENDING'
};

function recordChallenge(id, name, pass, detail = {}) {
  results.challenges.push({ id, name, pass, timestamp: new Date().toISOString(), ...detail });
  R.ok(`[${id}] ${name}`, pass, JSON.stringify(detail));
}

try {
  console.log(`\n======================================================`);
  console.log(`BẮT ĐẦU ADVERSARIAL CHALLENGER SUITE: MẢNG 6 (HCJJ0T-96)`);
  console.log(`Run Tag: ${runTag}`);
  console.log(`Target Frontend: ${FE}`);
  console.log(`======================================================\n`);

  // 1. Khởi tạo các vai trò
  const buyer = await login('buyer-a');
  const seller = await login('seller-a');
  const support = await login('support');
  const admin = await login('admin');

  await ensureAddress(buyer);
  const buyerWallet = await apiCall('/wallet', T(buyer));
  if (BigInt(buyerWallet.balance) < 1000000n) {
    const topup = await apiCall('/wallet/topups', { method: 'POST', token: buyer.token, key: uuid(), body: { amount: '10000000' } });
    await apiCall('/demo/wallet-topups/' + topup.id + '/events', { method: 'POST', token: support.token, body: { outcome: 'SUCCEEDED' } });
  }

  const categories = await apiCall('/categories');
  const categoryId = categories[0].id;

  async function createOrder(title, price = '250000') {
    const prod = await createApprovedProduct(seller, {
      categoryId,
      title: `${title} ${runTag}`,
      description: `Sản phẩm kiểm thử đối kháng Challenger [${runTag}]`,
      condition: 'NEW',
      price,
      image: '/assets/stitch/bowl.webp',
      status: 'ACTIVE',
      initialQuantity: 10,
    });

    for (const item of await apiCall('/me/cart', T(buyer))) {
      await apiCall('/me/cart/items/' + item.id, { method: 'DELETE', token: buyer.token });
    }
    const addressId = await ensureAddress(buyer);
    const body = { items: [{ productId: prod.id, quantity: 1 }], addressId };
    const quote = await apiCall('/checkout/quote', { method: 'POST', token: buyer.token, body });
    const order = await apiCall('/checkout', { method: 'POST', token: buyer.token, key: uuid(), body: { ...body, quoteReference: quote.quoteReference } });
    await apiCall(`/orders/${order.id}/payments`, { method: 'POST', token: buyer.token, key: uuid(), body: { method: 'WALLET' } });
    
    const paidOrder = await waitFor(async () => {
      const o = await apiCall('/orders/' + order.id, T(buyer));
      return o.status === 'PAID' ? o : null;
    });
    return { prod, order: paidOrder };
  }

  // =========================================================================
  // CHALLENGE R1: Negative Test Validity (Seller cannot mark order as "Đã giao")
  // =========================================================================
  console.log('\n--- CHALLENGE R1: SELLER "ĐÃ GIAO" NEGATIVE TEST & PERMISSIONS ---');
  const { order: orderR1 } = await createOrder('Đơn Thử Nghiệm R1 Negative');
  console.log(`Đã tạo Đơn R1: #${orderR1.order_number} (${orderR1.id})`);

  // Seller chuẩn bị và tạo vận đơn
  await apiCall(`/seller/orders/${orderR1.id}/prepare`, { method: 'POST', token: seller.token });
  const shipR1 = await apiCall(`/seller/orders/${orderR1.id}/shipment`, { method: 'POST', token: seller.token, key: uuid() });
  console.log(`Shipment R1 created: ${shipR1.id}, tracking: ${shipR1.tracking_code}`);

  // R1.1: DOM Deep Inspection (Playwright Browser)
  const sellerPage = await page(b, { width: 1440, height: 1000, session: seller });
  await open(sellerPage, `seller/orders/${orderR1.id}`);
  await sellerPage.waitForLoadState('networkidle').catch(() => {});

  // Lấy toàn bộ các nút trên trang và kiểm tra nội dung
  const allButtons = await sellerPage.evaluate(() => {
    return Array.from(document.querySelectorAll('button')).map(btn => ({
      text: (btn.innerText || btn.textContent || '').trim(),
      ariaLabel: btn.getAttribute('aria-label') || '',
      disabled: btn.disabled,
      visible: btn.offsetParent !== null
    }));
  });

  const deliveredButtons = allButtons.filter(b => 
    /đã giao|giao thành công|ký nhận & giao|delivered/i.test(b.text) ||
    /đã giao|giao thành công|ký nhận & giao|delivered/i.test(b.ariaLabel)
  );

  const warningNoticePresent = await sellerPage.evaluate(() => {
    const text = document.body.innerText;
    return /Người bán không có nút “Đã giao”/i.test(text);
  });

  recordChallenge('CHAL-R1-DOM-01', 'Seller UI has strictly 0 "Đã giao" buttons in DOM', deliveredButtons.length === 0, {
    totalButtonsOnPage: allButtons.length,
    matchingDeliveredButtons: deliveredButtons
  });

  recordChallenge('CHAL-R1-DOM-02', 'Seller UI renders explicit warning notice that Seller cannot self-deliver', warningNoticePresent, {
    warningNoticePresent
  });

  // R1.2: Adversarial API Probing (Direct API Bypass Attempt)
  // Kịch bản tấn công: Seller cố tình bypass UI và gọi API để đánh dấu đơn hàng DELIVERED
  let sellerDeliveryFailed = false;
  let sellerDeliveryError = null;
  try {
    await apiCall(`/demo/shipments/${shipR1.id}/events`, {
      method: 'POST',
      token: seller.token,
      key: uuid(),
      body: { status: 'DELIVERED' }
    });
  } catch (e) {
    sellerDeliveryFailed = true;
    sellerDeliveryError = { status: e.status, code: e.body?.code, detail: e.body?.detail };
  }

  recordChallenge('CHAL-R1-API-01', 'Seller calling /demo/shipments/:id/events is rejected with 403 Forbidden', 
    sellerDeliveryFailed && sellerDeliveryError?.status === 403 && sellerDeliveryError?.code === 'PERMISSION_DENIED',
    sellerDeliveryError
  );

  // Kịch bản tấn công: Seller cố tình gọi Reconcile endpoint
  let sellerReconcileFailed = false;
  let sellerReconcileError = null;
  try {
    await apiCall(`/operations/shipments/${shipR1.id}/reconcile`, {
      method: 'POST',
      token: seller.token,
      key: uuid(),
      body: { outcome: 'SUCCEEDED' }
    });
  } catch (e) {
    sellerReconcileFailed = true;
    sellerReconcileError = { status: e.status, code: e.body?.code, detail: e.body?.detail };
  }

  recordChallenge('CHAL-R1-API-02', 'Seller calling /operations/shipments/:id/reconcile is rejected with 403 Forbidden',
    sellerReconcileFailed && sellerReconcileError?.status === 403 && sellerReconcileError?.code === 'PERMISSION_DENIED',
    sellerReconcileError
  );

  // Kịch bản tấn công: Buyer cố tình gọi /demo/shipments/:id/events
  let buyerDeliveryFailed = false;
  let buyerDeliveryError = null;
  try {
    await apiCall(`/demo/shipments/${shipR1.id}/events`, {
      method: 'POST',
      token: buyer.token,
      key: uuid(),
      body: { status: 'DELIVERED' }
    });
  } catch (e) {
    buyerDeliveryFailed = true;
    buyerDeliveryError = { status: e.status, code: e.body?.code, detail: e.body?.detail };
  }

  recordChallenge('CHAL-R1-API-03', 'Buyer calling /demo/shipments/:id/events is rejected with 403 Forbidden',
    buyerDeliveryFailed && buyerDeliveryError?.status === 403,
    buyerDeliveryError
  );

  // Kịch bản hợp lệ: Chỉ Support/Carrier simulator được phép cập nhật
  const supportSim = await apiCall(`/demo/shipments/${shipR1.id}/events`, {
    method: 'POST',
    token: support.token,
    key: uuid(),
    body: { status: 'DELIVERED' }
  });
  recordChallenge('CHAL-R1-API-04', 'Support with SHIPPING.UPDATE_STATUS successfully simulates delivery',
    supportSim.effect === 'APPLIED',
    supportSim
  );

  await sellerPage.close();

  // =========================================================================
  // CHALLENGE R2: Operations Exception Queue & Single Case Invariant
  // =========================================================================
  console.log('\n--- CHALLENGE R2: RECONCILE IDEMPOTENCY & SINGLE CASE INVARIANT ---');
  const { order: orderR2 } = await createOrder('Đơn Thử Nghiệm R2 Idempotency');
  console.log(`Đã tạo Đơn R2: #${orderR2.order_number} (${orderR2.id})`);

  await apiCall(`/seller/orders/${orderR2.id}/prepare`, { method: 'POST', token: seller.token });

  // Tạo shipment FAILED có chủ đích
  const failedShipment = await apiCall(`/operations/orders/${orderR2.id}/shipment`, {
    method: 'POST',
    token: support.token,
    key: uuid(),
    body: { outcome: 'FAILED' }
  });
  console.log(`Failed shipment created: ${failedShipment.id}, request_status: ${failedShipment.request_status}`);

  // Reconcile lần 1
  const rec1 = await apiCall(`/operations/shipments/${failedShipment.id}/reconcile`, {
    method: 'POST',
    token: support.token,
    key: uuid(),
    body: { outcome: 'SUCCEEDED' }
  });
  console.log(`Reconcile 1: tracking = ${rec1.tracking_code}`);

  // Stress test: Gọi reconcile 5 lần liên tiếp với các key khác nhau
  const replayResults = [];
  for (let i = 2; i <= 6; i++) {
    const recAgain = await apiCall(`/operations/shipments/${failedShipment.id}/reconcile`, {
      method: 'POST',
      token: support.token,
      key: uuid(),
      body: { outcome: 'SUCCEEDED' }
    });
    replayResults.push(recAgain);
  }

  const allSameTracking = replayResults.every(r => r.tracking_code === rec1.tracking_code);
  const allSameId = replayResults.every(r => r.id === failedShipment.id);
  const allSucceeded = replayResults.every(r => r.request_status === 'SUCCEEDED');

  recordChallenge('CHAL-R2-RECONCILE-01', 'Replay reconcile 5 times preserves identical tracking code (idempotent)',
    allSameTracking && allSameId && allSucceeded,
    { initialTracking: rec1.tracking_code, replaysCount: replayResults.length, allSame: allSameTracking }
  );

  // Kiểm tra concurrency: Gọi Reconcile song song 3 requests cùng lúc
  const parallelReconciles = await Promise.all([
    apiCall(`/operations/shipments/${failedShipment.id}/reconcile`, { method: 'POST', token: support.token, key: uuid(), body: { outcome: 'SUCCEEDED' } }),
    apiCall(`/operations/shipments/${failedShipment.id}/reconcile`, { method: 'POST', token: support.token, key: uuid(), body: { outcome: 'SUCCEEDED' } }),
    apiCall(`/operations/shipments/${failedShipment.id}/reconcile`, { method: 'POST', token: support.token, key: uuid(), body: { outcome: 'SUCCEEDED' } })
  ]);
  const parallelSameTracking = parallelReconciles.every(r => r.tracking_code === rec1.tracking_code);
  recordChallenge('CHAL-R2-RECONCILE-02', 'Concurrent reconcile calls return identical tracking code without conflict',
    parallelSameTracking,
    { count: parallelReconciles.length }
  );

  // Single Case Invariant Stress Test:
  // Tiến hành giao thất bại: HANDED_OVER -> IN_TRANSIT -> DELIVERY_FAILED
  await apiCall(`/demo/shipments/${failedShipment.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'HANDED_OVER' } });
  await apiCall(`/demo/shipments/${failedShipment.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'IN_TRANSIT' } });
  const firstFail = await apiCall(`/demo/shipments/${failedShipment.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'DELIVERY_FAILED' } });

  const casesAfterFirstFail = await apiCall(`/orders/${orderR2.id}/cases`, T(buyer));
  console.log(`Cases count after first DELIVERY_FAILED: ${casesAfterFirstFail.length}`);

  recordChallenge('CHAL-R2-CASE-01', 'DELIVERY_FAILED opens exactly 1 case with type DELIVERY_FAILURE',
    casesAfterFirstFail.length === 1 && casesAfterFirstFail[0].case_type === 'DELIVERY_FAILURE',
    { casesCount: casesAfterFirstFail.length, caseType: casesAfterFirstFail[0]?.case_type, caseId: casesAfterFirstFail[0]?.id }
  );

  // Replay DELIVERY_FAILED 5 lần liên tiếp với các idempotency key khác nhau
  const replayFailEffects = [];
  for (let i = 1; i <= 5; i++) {
    const replayRes = await apiCall(`/demo/shipments/${failedShipment.id}/events`, {
      method: 'POST',
      token: support.token,
      key: uuid(),
      body: { status: 'DELIVERY_FAILED' }
    });
    replayFailEffects.push(replayRes);
  }

  const casesAfterReplays = await apiCall(`/orders/${orderR2.id}/cases`, T(buyer));
  console.log(`Cases count after 5 replay events: ${casesAfterReplays.length}`);

  recordChallenge('CHAL-R2-CASE-02', 'Replaying DELIVERY_FAILED 5 times does NOT create a 2nd case (order_cases_one_open invariant)',
    casesAfterReplays.length === 1 && casesAfterReplays[0].id === casesAfterFirstFail[0].id,
    { casesCount: casesAfterReplays.length, originalCaseId: casesAfterFirstFail[0]?.id, finalCaseId: casesAfterReplays[0]?.id }
  );

  // =========================================================================
  // CHALLENGE R3: 3-Party Dispute Flow & Complete Audit Trail Verification
  // =========================================================================
  console.log('\n--- CHALLENGE R3: 3-PARTY DISPUTE & COMPLETE AUDIT TRAIL ---');
  const { order: orderR3 } = await createOrder('Đơn Thử Nghiệm R3 Dispute Flow');
  console.log(`Đã tạo Đơn R3: #${orderR3.order_number} (${orderR3.id})`);

  // Chuẩn bị, tạo vận đơn và giao hàng thành công
  await apiCall(`/seller/orders/${orderR3.id}/prepare`, { method: 'POST', token: seller.token });
  const shipR3 = await apiCall(`/seller/orders/${orderR3.id}/shipment`, { method: 'POST', token: seller.token, key: uuid() });
  await apiCall(`/demo/shipments/${shipR3.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'HANDED_OVER' } });
  await apiCall(`/demo/shipments/${shipR3.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'IN_TRANSIT' } });
  await apiCall(`/demo/shipments/${shipR3.id}/events`, { method: 'POST', token: support.token, key: uuid(), body: { status: 'DELIVERY_DELIVERED', status: 'DELIVERED' } });

  // 1. Party 1 (BUYER): Mở khiếu nại DAMAGED kèm bằng chứng ảnh
  const buyerComplaintText = 'Hàng bị vỡ toàn bộ thấu kính quang học khi mở kiện kiểm tra. Yêu cầu bồi hoàn.';
  const buyerEvidenceRef = '/assets/stitch/camera.webp';
  const openComplaintRes = await apiCall(`/orders/${orderR3.id}/complaints`, {
    method: 'POST',
    token: buyer.token,
    key: uuid(),
    body: {
      kind: 'DAMAGED',
      description: buyerComplaintText,
      evidence: [buyerEvidenceRef]
    }
  });
  const disputeCaseId = openComplaintRes.header?.id || openComplaintRes.id;
  console.log(`Dispute case opened: ${disputeCaseId}`);

  // 2. Party 2 (SELLER): Người bán tiếp nhận và phản hồi chính thức
  const sellerResponseText = 'Shop đồng ý hoàn tiền không cần trả hàng do chi phí vận chuyển thu hồi cao hơn giá trị linh kiện.';
  const sellerRespondRes = await apiCall(`/seller/cases/${disputeCaseId}/respond`, {
    method: 'POST',
    token: seller.token,
    key: uuid(),
    body: { text: sellerResponseText }
  });

  // 3. Party 3 (SUPPORT): Nhân viên tiếp nhận, thêm ghi chú và phán quyết
  // Support claim case
  await apiCall(`/operations/cases/${disputeCaseId}/claim`, { method: 'POST', token: support.token });

  // Support add internal note
  const staffInternalNote = 'Support đã đối chiếu hình ảnh vỡ kính và xác nhận phản hồi đồng ý của người bán.';
  await apiCall(`/operations/cases/${disputeCaseId}/notes`, {
    method: 'POST',
    token: support.token,
    body: { text: staffInternalNote }
  });

  // Support decide case: REFUND_NO_RETURN
  const staffDecisionNote = 'Phê duyệt hoàn tiền không cần trả hàng cho người mua theo sự thống nhất giữa hai bên.';
  const decideRes = await apiCall(`/operations/cases/${disputeCaseId}/decide`, {
    method: 'POST',
    token: support.token,
    body: {
      decision: 'REFUND_NO_RETURN',
      note: staffDecisionNote
    }
  });

  // 4. Audit Trail Deep Verification:
  const caseDetail = await apiCall(`/operations/cases/${disputeCaseId}`, T(support));

  // Kiểm tra header & trạng thái
  const isResolved = caseDetail.header?.status === 'RESOLVED';
  const isRefundNoReturn = caseDetail.header?.decision === 'REFUND_NO_RETURN';
  const isAssigned = caseDetail.header?.assigned === true;

  recordChallenge('CHAL-R3-STATUS-01', 'Case resolves to RESOLVED with decision REFUND_NO_RETURN',
    isResolved && isRefundNoReturn && isAssigned,
    { status: caseDetail.header?.status, decision: caseDetail.header?.decision, assigned: caseDetail.header?.assigned }
  );

  // Kiểm tra phản hồi người bán
  const sellerResponseRecorded = caseDetail.seller_response === sellerResponseText;
  const sellerRespondedAtValid = !!caseDetail.seller_responded_at;

  recordChallenge('CHAL-R3-SELLER-01', 'Seller response and timestamp are completely recorded in case details',
    sellerResponseRecorded && sellerRespondedAtValid,
    { seller_response: caseDetail.seller_response, responded_at: caseDetail.seller_responded_at }
  );

  // Kiểm tra ghi chú (Case Notes) cho cả 3 bên: BUYER, SELLER, STAFF
  const notes = caseDetail.notes || [];
  const buyerNote = notes.find(n => n.kind === 'BUYER' && n.body.includes(buyerComplaintText));
  const sellerNote = notes.find(n => n.kind === 'SELLER' && n.body.includes(sellerResponseText));
  const staffNote = notes.find(n => n.kind === 'STAFF' && n.body.includes(staffInternalNote));
  const decisionNote = notes.find(n => n.kind === 'STAFF' && n.body.includes(staffDecisionNote));

  const all3PartiesInNotes = !!buyerNote && !!sellerNote && !!staffNote && !!decisionNote;

  recordChallenge('CHAL-R3-NOTES-01', 'Case notes timeline contains full audit trail for all 3 parties (BUYER, SELLER, STAFF)',
    all3PartiesInNotes,
    {
      totalNotes: notes.length,
      hasBuyerNote: !!buyerNote,
      hasSellerNote: !!sellerNote,
      hasStaffInternalNote: !!staffNote,
      hasStaffDecisionNote: !!decisionNote
    }
  );

  // Kiểm tra bằng chứng (Evidence)
  const evidenceList = caseDetail.evidence || [];
  const hasEvidence = evidenceList.some(e => e.ref === buyerEvidenceRef);

  recordChallenge('CHAL-R3-EVIDENCE-01', 'Attached image evidence is completely recorded and linked to case',
    hasEvidence,
    { evidenceList }
  );

  // Kiểm tra Audit Log trên đơn hàng (/operations/orders/:id/events)
  const orderEvents = await apiCall(`/operations/orders/${orderR3.id}/events`, T(admin));
  const orderCaseOpen = orderEvents.find(e => e.action === 'CASE.OPENED' && e.actor_role === 'BUYER');
  const orderCaseSeller = orderEvents.find(e => e.action === 'CASE.SELLER_RESPONDED' && e.actor_role === 'SELLER');
  const orderCaseClaimed = orderEvents.find(e => e.action === 'CASE.CLAIMED' && e.actor_role === 'OPERATIONS');
  const orderCaseDecision = orderEvents.find(e => e.action === 'CASE.DECISION' && e.actor_role === 'OPERATIONS');

  const orderAuditTrailComplete = !!orderCaseOpen && !!orderCaseSeller && !!orderCaseClaimed && !!orderCaseDecision;

  recordChallenge('CHAL-R3-AUDIT-01', 'Order Audit Log (/operations/orders/:id/events) recorded complete immutable trail for all 3 parties (BUYER, SELLER, OPERATIONS)',
    orderAuditTrailComplete,
    {
      totalOrderEvents: orderEvents.length,
      hasCaseOpenByBuyer: !!orderCaseOpen,
      hasCaseSellerResponse: !!orderCaseSeller,
      hasCaseClaimByOperations: !!orderCaseClaimed,
      hasCaseDecisionByOperations: !!orderCaseDecision
    }
  );

  // Kiểm tra Platform Audit Log (/operations/audit?action=CASE.)
  const platformCaseAudits = await apiCall('/operations/audit?action=CASE.', T(admin));
  const hasPlatformCaseAudits = platformCaseAudits.length >= 4 &&
    platformCaseAudits.some(a => a.action === 'CASE.OPENED') &&
    platformCaseAudits.some(a => a.action === 'CASE.SELLER_RESPONDED') &&
    platformCaseAudits.some(a => a.action === 'CASE.DECISION');

  recordChallenge('CHAL-R3-AUDIT-02', 'Platform Audit Log (/operations/audit?action=CASE.) indexes all dispute lifecycle actions',
    hasPlatformCaseAudits,
    { totalCaseAuditsFound: platformCaseAudits.length }
  );

  // Final Assessment
  const allPassed = results.challenges.every(c => c.pass);
  results.verdict = allPassed ? 'APPROVE' : 'REJECT';
  console.log(`\n======================================================`);
  console.log(`CHALLENGER VERDICT: ${results.verdict}`);
  console.log(`Total Challenges: ${results.challenges.length}, Passed: ${results.challenges.filter(c => c.pass).length}, Failed: ${results.challenges.filter(c => !c.pass).length}`);
  console.log(`======================================================\n`);

} catch (e) {
  console.error('\nCHALLENGER EXECUTION ERROR:', e);
  results.verdict = 'REJECT';
  results.error = String(e?.message ?? e);
} finally {
  results.finishedAt = new Date().toISOString();
  await b.close();
  process.exit(results.verdict === 'APPROVE' ? 0 : 1);
}
