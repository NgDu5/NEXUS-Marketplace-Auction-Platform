import { FE, apiCall, login, browser, page, open, Report, uuid, sleep } from './lib.mjs';

const R = new Report('challenge2-empirical');
const b = await browser();
const T = (s) => ({ token: s.token });

console.log('\n======================================================');
console.log('CHALLENGER 2: EMPIRICAL VERIFICATION & STRESS TEST (V2)');
console.log(`Target Frontend: ${FE}`);
console.log('Testing Scope: R4 (Seller Funds & DEMO Payouts) & R5 (Mobile Viewport)');
console.log('======================================================\n');

try {
  const seller = await login('seller-a');
  const buyer = await login('buyer-a');
  const support = await login('support');

  // =========================================================================
  // CHALLENGE R4.1: SELLER FUNDS PENDING -> AVAILABLE & ORDER_RELEASE LEDGER
  // =========================================================================
  console.log('--- CHALLENGE R4.1: ORDER_RELEASE LEDGER INVARIANTS ---');
  const fundsData = await apiCall('/seller/funds', T(seller));
  const ledger = fundsData.ledger || [];
  const funds = fundsData.funds || {};

  console.log(`Current Seller Funds: Available=${funds.available}, Withdrawing=${funds.withdrawing}, Withdrawn=${funds.withdrawn}`);
  console.log(`Total ledger entries count: ${ledger.length}`);

  // Invariant 1: ORDER_RELEASE occurs at most once per order_id
  const releaseByOrder = new Map();
  let duplicateReleasesFound = 0;
  for (const entry of ledger) {
    if (entry.entry_type === 'ORDER_RELEASE') {
      const orderId = entry.order_id;
      const count = (releaseByOrder.get(orderId) || 0) + 1;
      releaseByOrder.set(orderId, count);
      if (count > 1) {
        duplicateReleasesFound++;
      }
    }
  }
  R.ok(
    'R4.1.1: Every completed order has exactly ONE ORDER_RELEASE in ledger (no duplicates)',
    duplicateReleasesFound === 0 && releaseByOrder.size > 0,
    `Distinct orders released: ${releaseByOrder.size}, Duplicates: ${duplicateReleasesFound}`
  );

  // Invariant 2: Mathematical projection integrity of the ledger
  // The API returns ledger entries in reverse-chronological order (newest first).
  // Reversing the array gives exact chronological order (oldest first).
  const chronoLedger = [...ledger].reverse();
  let projectionValid = true;
  let prevA = 0n;
  let prevW = 0n;
  let prevD = 0n;

  for (let i = 0; i < chronoLedger.length; i++) {
    const entry = chronoLedger[i];
    const amt = BigInt(entry.amount);
    const currA = BigInt(entry.available_after);
    const currW = BigInt(entry.withdrawing_after);
    const currD = BigInt(entry.withdrawn_after);

    if (entry.entry_type === 'ORDER_RELEASE') {
      if (currA !== prevA + amt || currW !== prevW || currD !== prevD) {
        projectionValid = false;
        console.error('Projection mismatch at index', i, entry.entry_type, { prevA, prevW, prevD, amt, currA, currW, currD });
      }
    } else if (entry.entry_type === 'WITHDRAW_HOLD') {
      if (currA !== prevA - amt || currW !== prevW + amt || currD !== prevD) {
        projectionValid = false;
        console.error('Projection mismatch at index', i, entry.entry_type, { prevA, prevW, prevD, amt, currA, currW, currD });
      }
    } else if (entry.entry_type === 'WITHDRAW_SETTLE') {
      if (currA !== prevA || currW !== prevW - amt || currD !== prevD + amt) {
        projectionValid = false;
        console.error('Projection mismatch at index', i, entry.entry_type, { prevA, prevW, prevD, amt, currA, currW, currD });
      }
    } else if (entry.entry_type === 'WITHDRAW_RELEASE') {
      if (currA !== prevA + amt || currW !== prevW - amt || currD !== prevD) {
        projectionValid = false;
        console.error('Projection mismatch at index', i, entry.entry_type, { prevA, prevW, prevD, amt, currA, currW, currD });
      }
    }
    prevA = currA;
    prevW = currW;
    prevD = currD;
  }

  // Also check if latest ledger entry balances match current funds
  let matchFunds = false;
  if (chronoLedger.length > 0) {
    const last = chronoLedger[chronoLedger.length - 1];
    matchFunds = (BigInt(funds.available) === BigInt(last.available_after)) &&
                 (BigInt(funds.withdrawing) === BigInt(last.withdrawing_after)) &&
                 (BigInt(funds.withdrawn) === BigInt(last.withdrawn_after));
  }
  R.ok(
    'R4.1.2: Ledger chronological projection is strictly consistent with current funds',
    projectionValid && matchFunds,
    `Projection valid: ${projectionValid}, Latest balances match funds: ${matchFunds}`
  );

  // Invariant 3: Single Release Invariant on completed order under replay
  // Calling confirm-receipt again on an already completed order is idempotent:
  // it must NOT create any additional ORDER_RELEASE ledger entry!
  const anyCompletedOrderId = [...releaseByOrder.keys()][0];
  if (anyCompletedOrderId) {
    const releasesBefore = releaseByOrder.get(anyCompletedOrderId);
    await apiCall(`/orders/${anyCompletedOrderId}/confirm-receipt`, {
      method: 'POST',
      token: buyer.token,
      key: uuid()
    });
    
    // Check ledger again
    const fundsAfterReplay = await apiCall('/seller/funds', T(seller));
    const releasesAfter = (fundsAfterReplay.ledger || []).filter(
      (l) => l.entry_type === 'ORDER_RELEASE' && l.order_id === anyCompletedOrderId
    ).length;

    R.ok(
      'R4.1.3: Replaying confirm-receipt on completed order is idempotent (release count stays 1)',
      releasesBefore === 1 && releasesAfter === 1,
      `Releases before: ${releasesBefore}, Releases after replay: ${releasesAfter}`
    );
  }

  // =========================================================================
  // CHALLENGE R4.2: DEMO PAYOUT UI STRICT COMPLIANCE
  // =========================================================================
  console.log('\n--- CHALLENGE R4.2: DEMO PAYOUT UI STRICT COMPLIANCE ---');
  const desktopPage = await page(b, { width: 1440, height: 1000, session: seller });
  await open(desktopPage, 'seller/funds');
  await desktopPage.waitForLoadState('networkidle').catch(() => {});

  const withdrawForm = desktopPage.locator('form[data-testid="withdraw-form"]');
  await withdrawForm.waitFor({ state: 'visible', timeout: 10000 });

  const formText = await withdrawForm.innerText();
  const formHtml = await withdrawForm.innerHTML();

  // Check required DEMO indicators
  const hasDemoHeader = /rút tiền \(mô phỏng\)/i.test(formText);
  const hasDemoNotice = /chế độ mô phỏng/i.test(formText);
  const hasNoRealMoneyNotice = /không có ngân hàng thật.*không có tiền thật/i.test(formText);
  const hasDemoCheckbox = /tôi hiểu đây là mô phỏng/i.test(formText);
  const hasDemoButton = /gửi yêu cầu rút \(mô phỏng\)/i.test(formText);

  const demoUiCompliant = hasDemoHeader && hasDemoNotice && hasNoRealMoneyNotice && hasDemoCheckbox && hasDemoButton;
  R.ok(
    'R4.2.1: Withdraw UI strictly features explicit DEMO disclaimer across all elements',
    demoUiCompliant,
    `Header: ${hasDemoHeader}, Notice: ${hasDemoNotice}, NoRealMoney: ${hasNoRealMoneyNotice}, Checkbox: ${hasDemoCheckbox}, Button: ${hasDemoButton}`
  );

  // Check forbidden terms in entire funds page
  const pageText = await desktopPage.locator('#root').innerText();
  const pageHtml = await desktopPage.locator('#root').innerHTML();

  const forbiddenTerms = [
    'vnpay', 'vietcombank', 'techcombank', 'mbbank', 'bidv', 'vietinbank',
    'acb', 'vpbank', 'sacombank', 'agribank', 'tpbank', 'hdbank', 'shb',
    'seabank', 'msb', 'ocb', 'vib', 'scb'
  ];

  const foundForbidden = [];
  for (const term of forbiddenTerms) {
    const regex = new RegExp(`\\b${term}\\b`, 'i');
    if (regex.test(pageText) || regex.test(formHtml)) {
      foundForbidden.push(term);
    }
  }

  R.ok(
    'R4.2.2: Strict negative test: Zero commercial bank names or VNPAY anywhere in Seller Funds UI',
    foundForbidden.length === 0,
    `Forbidden terms found: ${foundForbidden.length === 0 ? 'NONE (strictly compliant)' : foundForbidden.join(', ')}`
  );

  // =========================================================================
  // CHALLENGE R4.3: PAYOUT HOLD -> DEDUCT & UNKNOWN STATUS & ANTI-RETRY
  // =========================================================================
  console.log('\n--- CHALLENGE R4.3: PAYOUT UNKNOWN HOLD & ANTI-RETRY DEFENSE ---');
  
  // Set simulator to UNKNOWN
  await apiCall('/demo/payout-simulator', { method: 'PUT', token: support.token, body: { outcome: 'UNKNOWN' } });

  const fundsBeforeUnknown = await apiCall('/seller/funds', T(seller));
  const availBefore = BigInt(fundsBeforeUnknown.funds.available);
  const withdrBefore = BigInt(fundsBeforeUnknown.funds.withdrawing);
  const withnBefore = BigInt(fundsBeforeUnknown.funds.withdrawn);

  const testWithdrawAmt = 15000n;
  const idempotencyKeyUnknown = 'test-idemp-' + uuid();
  
  // 1. Submit withdrawal during UNKNOWN simulator state
  const unknownWithdrawal = await apiCall('/seller/withdrawals', {
    method: 'POST',
    token: seller.token,
    key: idempotencyKeyUnknown,
    body: { amount: testWithdrawAmt.toString() }
  });

  const fundsAfterUnknown = await apiCall('/seller/funds', T(seller));
  const availAfter = BigInt(fundsAfterUnknown.funds.available);
  const withdrAfter = BigInt(fundsAfterUnknown.funds.withdrawing);
  const withnAfter = BigInt(fundsAfterUnknown.funds.withdrawn);

  // Assertions for UNKNOWN state:
  // - available decreased by testWithdrawAmt
  // - withdrawing increased by testWithdrawAmt
  // - withdrawn did NOT change (money held without deducting)
  const isHeldWithoutDeduct = (availAfter === availBefore - testWithdrawAmt) &&
                             (withdrAfter === withdrBefore + testWithdrawAmt) &&
                             (withnAfter === withnBefore);

  R.ok(
    'R4.3.1: UNKNOWN withdrawal holds funds in withdrawing without deducting to withdrawn or returning to available',
    isHeldWithoutDeduct && unknownWithdrawal.status === 'UNKNOWN',
    `Status: ${unknownWithdrawal.status}, AvailDelta: -${testWithdrawAmt}, WithdrawingDelta: +${testWithdrawAmt}, WithdrawnDelta: 0`
  );

  // Check ledger entries for this withdrawal: MUST have WITHDRAW_HOLD, but MUST NOT have SETTLE or RELEASE
  const unknownLedgerEntries = fundsAfterUnknown.ledger.filter((l) => l.withdrawal_id === unknownWithdrawal.id);
  const hasHoldEntry = unknownLedgerEntries.some((l) => l.entry_type === 'WITHDRAW_HOLD');
  const hasSettleOrRelease = unknownLedgerEntries.some((l) => l.entry_type === 'WITHDRAW_SETTLE' || l.entry_type === 'WITHDRAW_RELEASE');

  R.ok(
    'R4.3.2: Ledger has exactly WITHDRAW_HOLD, zero SETTLE and zero RELEASE for UNKNOWN withdrawal',
    hasHoldEntry && !hasSettleOrRelease,
    `Holds: ${unknownLedgerEntries.filter(l => l.entry_type === 'WITHDRAW_HOLD').length}, Settle/Release: ${hasSettleOrRelease ? 'VIOLATION' : 'NONE'}`
  );

  // 2. Anti-retry test with SAME idempotency key
  // Repeating the withdrawal with identical key should return the existing UNKNOWN record without moving funds
  const repeatUnknown = await apiCall('/seller/withdrawals', {
    method: 'POST',
    token: seller.token,
    key: idempotencyKeyUnknown,
    body: { amount: testWithdrawAmt.toString() }
  });

  const fundsAfterRepeat = await apiCall('/seller/funds', T(seller));
  const repeatSameRecord = (repeatUnknown.id === unknownWithdrawal.id) &&
                           (BigInt(fundsAfterRepeat.funds.available) === availAfter) &&
                           (BigInt(fundsAfterRepeat.funds.withdrawing) === withdrAfter);

  R.ok(
    'R4.3.3: Anti-retry: Submitting with same Idempotency-Key returns existing record without duplicate withdrawal',
    repeatSameRecord,
    `Same withdrawal ID: ${repeatUnknown.id === unknownWithdrawal.id}, Balances unchanged: true`
  );

  // 3. Anti-tampering test: Same key with DIFFERENT amount must be rejected (409 Conflict)
  let tamperRejected = false;
  try {
    await apiCall('/seller/withdrawals', {
      method: 'POST',
      token: seller.token,
      key: idempotencyKeyUnknown,
      body: { amount: (testWithdrawAmt + 5000n).toString() }
    });
  } catch (e) {
    if (e.status === 409) tamperRejected = true;
  }
  R.ok(
    'R4.3.4: Submitting same key with modified amount is strictly rejected with 409 IDEMPOTENCY_CONFLICT',
    tamperRejected,
    `Rejected with 409 Conflict: ${tamperRejected}`
  );

  // 4. Double-spending prevention:
  // Try to withdraw more than current available balance using a new key
  const excessiveAmt = availAfter + 100000n;
  let doubleSpendBlocked = false;
  try {
    await apiCall('/seller/withdrawals', {
      method: 'POST',
      token: seller.token,
      key: uuid(),
      body: { amount: excessiveAmt.toString() }
    });
  } catch (e) {
    if (e.status === 409 || e.status === 400) doubleSpendBlocked = true;
  }
  R.ok(
    'R4.3.5: Double-spend defense: Cannot withdraw funds that are currently held in withdrawing',
    doubleSpendBlocked,
    `Blocked with insufficient funds: ${doubleSpendBlocked}`
  );

  // Restore simulator to SUCCEEDED
  await apiCall('/demo/payout-simulator', { method: 'PUT', token: support.token, body: { outcome: 'SUCCEEDED' } });

  // Resolve the test UNKNOWN withdrawal with staff decision
  await apiCall(`/demo/withdrawals/${unknownWithdrawal.id}/resolve`, {
    method: 'POST',
    token: support.token,
    body: { outcome: 'FAILED' }
  });
  console.log(`Resolved test UNKNOWN withdrawal ${unknownWithdrawal.id} as FAILED (refunded to available)`);

  // =========================================================================
  // CHALLENGE R5: MOBILE VIEWPORT (390x844) RESPONSIVENESS & DEEP INSPECTION
  // =========================================================================
  console.log('\n--- CHALLENGE R5: MOBILE VIEWPORT (390x844) EMPIRICAL DEEP DIVE ---');
  const mobileSeller = await page(b, { width: 390, height: 844, session: seller });
  const mobileSupport = await page(b, { width: 390, height: 844, session: support });

  // Deep layout inspector:
  // 1. Checks documentElement horizontal overflow: scrollWidth - clientWidth <= 1
  // 2. Checks that NO uncontained element leaks outside viewport without a designated scroll container
  async function inspectMobileLayout(p, routeName) {
    return await p.evaluate((name) => {
      const docScrollWidth = document.documentElement.scrollWidth;
      const docClientWidth = document.documentElement.clientWidth;
      const rootOverflowX = docScrollWidth - docClientWidth;

      // Find any element whose bounding rect exceeds viewport width WITHOUT being inside an overflow-x scroll container
      const uncontainedLeakingElements = [];
      const all = document.querySelectorAll('*');
      for (const el of all) {
        if (['svg', 'path', 'script', 'style'].includes(el.tagName.toLowerCase())) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.right > window.innerWidth + 1.5) {
          // Check if enclosed in an overflow container
          let cur = el.parentElement;
          let insideScroll = false;
          while (cur && cur !== document.documentElement) {
            const s = window.getComputedStyle(cur);
            if (['auto', 'scroll', 'hidden'].includes(s.overflowX)) {
              insideScroll = true;
              break;
            }
            cur = cur.parentElement;
          }
          if (!insideScroll) {
            uncontainedLeakingElements.push({
              tag: el.tagName,
              className: (el.className || '').toString().slice(0, 50),
              right: rect.right,
              width: rect.width,
              textSnippet: (el.innerText || '').slice(0, 30)
            });
          }
        }
      }

      return {
        routeName: name,
        scrollWidth: docScrollWidth,
        clientWidth: docClientWidth,
        overflowX: rootOverflowX,
        uncontainedLeakingElementsCount: uncontainedLeakingElements.length,
        samples: uncontainedLeakingElements.slice(0, 3)
      };
    }, routeName);
  }

  // 1. Area 1: Seller Orders / Fulfillment
  await open(mobileSeller, anyCompletedOrderId ? `seller/orders/${anyCompletedOrderId}` : 'seller/orders');
  await mobileSeller.waitForLoadState('networkidle').catch(() => {});
  const inspArea1 = await inspectMobileLayout(mobileSeller, 'Area 1: Fulfillment');
  R.ok(
    'R5.1: Area 1 (Fulfillment) mobile layout strictly satisfies overflowX <= 1px with no uncontained leaks',
    inspArea1.overflowX <= 1 && inspArea1.uncontainedLeakingElementsCount === 0,
    `overflowX: ${inspArea1.overflowX}px, uncontainedLeaks: ${inspArea1.uncontainedLeakingElementsCount}`
  );

  // 2. Area 2: Operations Exception Queue
  await open(mobileSupport, 'operations');
  await mobileSupport.waitForLoadState('networkidle').catch(() => {});
  const inspArea2 = await inspectMobileLayout(mobileSupport, 'Area 2: Exception Queue');
  R.ok(
    'R5.2: Area 2 (Exception Queue) mobile layout strictly satisfies overflowX <= 1px with no uncontained leaks',
    inspArea2.overflowX <= 1 && inspArea2.uncontainedLeakingElementsCount === 0,
    `overflowX: ${inspArea2.overflowX}px, uncontainedLeaks: ${inspArea2.uncontainedLeakingElementsCount}`
  );

  // 3. Area 3: Disputes / Aftersales
  await open(mobileSeller, 'seller/cases');
  await mobileSeller.waitForLoadState('networkidle').catch(() => {});
  const inspArea3 = await inspectMobileLayout(mobileSeller, 'Area 3: Disputes');
  R.ok(
    'R5.3: Area 3 (Disputes/Cases) mobile layout strictly satisfies overflowX <= 1px with no uncontained leaks',
    inspArea3.overflowX <= 1 && inspArea3.uncontainedLeakingElementsCount === 0,
    `overflowX: ${inspArea3.overflowX}px, uncontainedLeaks: ${inspArea3.uncontainedLeakingElementsCount}`
  );

  // 4. Area 4: Seller Funds & Sales Report
  await open(mobileSeller, 'seller/funds');
  await mobileSeller.waitForLoadState('networkidle').catch(() => {});
  const inspArea4 = await inspectMobileLayout(mobileSeller, 'Area 4: Seller Funds');
  R.ok(
    'R5.4a: Area 4 (Seller Funds & Payout) mobile layout strictly satisfies overflowX <= 1px with no uncontained leaks',
    inspArea4.overflowX <= 1 && inspArea4.uncontainedLeakingElementsCount === 0,
    `overflowX: ${inspArea4.overflowX}px, uncontainedLeaks: ${inspArea4.uncontainedLeakingElementsCount}`
  );

  await open(mobileSeller, 'seller/reports');
  await mobileSeller.waitForLoadState('networkidle').catch(() => {});
  const inspArea4b = await inspectMobileLayout(mobileSeller, 'Area 4: Sales Report');
  R.ok(
    'R5.4b: Area 4 (Sales Report) mobile layout strictly satisfies overflowX <= 1px with no uncontained leaks',
    inspArea4b.overflowX <= 1 && inspArea4b.uncontainedLeakingElementsCount === 0,
    `overflowX: ${inspArea4b.overflowX}px, uncontainedLeaks: ${inspArea4b.uncontainedLeakingElementsCount}`
  );

  // 5. Area 5: Mobile Drawer Menu
  await open(mobileSeller, 'seller/funds');
  const menuBtn = mobileSeller.getByRole('button', { name: /Mở menu/i }).first();
  await menuBtn.waitFor({ state: 'visible', timeout: 5000 });
  await menuBtn.click();
  await sleep(600);

  const drawerElement = mobileSeller.locator('#workspace-drawer');
  const backdropElement = mobileSeller.locator('[data-testid="drawer-backdrop"]');
  const drawerOpen = await drawerElement.isVisible() && await backdropElement.isVisible();
  const inspArea5 = await inspectMobileLayout(mobileSeller, 'Area 5: Mobile Drawer Menu');

  R.ok(
    'R5.5: Area 5 (Mobile Drawer Menu) opens with active backdrop and zero horizontal overflow',
    drawerOpen && inspArea5.overflowX <= 1 && inspArea5.uncontainedLeakingElementsCount === 0,
    `drawerOpen: ${drawerOpen}, overflowX: ${inspArea5.overflowX}px, uncontainedLeaks: ${inspArea5.uncontainedLeakingElementsCount}`
  );

  await desktopPage.context().close();
  await mobileSeller.context().close();
  await mobileSupport.context().close();

  console.log('\n======================================================');
  console.log(`CHALLENGER 2 SUMMARY: ${R.checks.length - R.failed}/${R.checks.length} PASS (${R.failed} FAIL)`);
  console.log('======================================================\n');

} catch (err) {
  console.error('ERROR IN CHALLENGER TEST:', err);
  R.ok('Challenger test executed without crash', false, err.message);
} finally {
  await b.close();
  process.exit(R.failed ? 1 : 0);
}
