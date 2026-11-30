import { expect } from '@playwright/test';
import { apiCall, browser, loginThroughPage, open, overflowX, page, Report, shot, uuid, writeEvidence } from './lib.mjs';

const report = new Report('operations-states');
const b = await browser();
const viewport = { width: 390, height: 844 };
const auditUrl = '/operations/audit';

async function check(label, work) {
  try {
    await work();
    report.ok(label, true);
  } catch (error) {
    report.ok(label, false, error.message.split('\n').slice(0, 6).join(' '));
  }
}

async function checkRecovery(p, route, endpoint, emptyBody, emptyText) {
  await p.goto('about:blank');
  const matcher = (url) => url.pathname === '/api/v1' + endpoint;
  let recovered = false;
  await p.route(matcher, (request) => request.fulfill({
    status: recovered ? 200 : 503,
    contentType: 'application/json',
    body: JSON.stringify(recovered ? emptyBody : { detail: 'Tạm thời không tải được dữ liệu.', code: 'QA_UNAVAILABLE' }),
  }));
  try {
    await open(p, route);
    const retry = p.getByRole('button', { name: 'Tải lại dữ liệu', exact: true });
    await expect(retry).toBeVisible({ timeout: 12000 });
    recovered = true;
    await Promise.all([
      p.waitForResponse((response) => matcher(new URL(response.url())) && response.status() === 200, { timeout: 12000 }),
      retry.click(),
    ]);
    await expect(p.getByText(emptyText, { exact: true })).toBeVisible();
    await expect(retry).toHaveCount(0);
  } finally {
    await p.unroute(matcher);
  }
}

try {
  const [seller, admin, support, buyer] = await Promise.all([page(b, viewport), page(b, viewport), page(b, viewport), page(b, viewport)]);
  const [sellerSession, adminSession, supportSession, buyerSession] = await Promise.all([
    loginThroughPage(seller, 'seller-a'), loginThroughPage(admin, 'admin'),
    loginThroughPage(support, 'support'), loginThroughPage(buyer, 'buyer-a'),
  ]);

  await check('Chỉ admin được đọc nhật ký trong bộ vai trò demo', async () => {
    for (const session of [sellerSession, supportSession, buyerSession]) {
      await expect(apiCall(auditUrl, session)).rejects.toMatchObject({ status: 403 });
    }
    await expect(apiCall(auditUrl)).rejects.toMatchObject({ status: 401 });
    expect(await apiCall(auditUrl, adminSession)).toBeInstanceOf(Array);
  });

  const marker = 'Kiểm tồn QA ' + uuid().slice(0, 8);
  const [stock] = await apiCall('/seller/inventory', sellerSession);
  const sellerId = (await apiCall('/me', sellerSession)).id;
  if (!stock) throw new Error('Kho QA không có sản phẩm để thử.');
  const adjustmentRoute = 'seller/inventory/adjust?product=' + stock.id;
  await check('Liên kết kho cũ có cách chọn lại trên cả hai màn', async () => {
    for (const route of ['seller/inventory/adjust', 'seller/inventory/ledger']) {
      await open(seller, route + '?product=' + uuid());
      await expect(seller.getByText(/Sản phẩm trong liên kết không có/)).toBeVisible();
      await seller.getByLabel('Sản phẩm (SKU)').selectOption(stock.id);
      await expect(seller.getByLabel('Sản phẩm (SKU)')).toHaveValue(stock.id);
    }
  });

  await check('Điều chỉnh tồn trên màn nhỏ chặn số lượng và lưu đúng phiếu', async () => {
    await open(seller, adjustmentRoute);
    const submit = seller.getByRole('button', { name: 'Xác nhận điều chỉnh' });
    await expect(submit).toBeDisabled();
    await seller.getByRole('radio', { name: /Ghi giảm/ }).check();
    const quantity = seller.getByRole('textbox', { name: 'Số lượng thay đổi' });
    await quantity.fill(String(stock.on_hand_quantity + 1));
    await expect(seller.getByText('Chưa thể giảm xuống mức này')).toBeVisible();
    await seller.getByLabel(/Lý do \(bắt buộc/).fill(marker);
    await expect(submit).toBeDisabled();
    await seller.getByRole('radio', { name: /Nhập thêm/ }).check();
    await quantity.fill('1000000');
    await expect(seller.getByRole('button', { name: 'Tăng số lượng' })).toBeDisabled();
    await quantity.fill('2');
    await submit.click();
    await expect(seller.getByText(/Đã ghi phiếu \+2/)).toBeVisible();
    expect(await overflowX(seller)).toBeLessThanOrEqual(1);
    await shot(seller, 'operations/stock-adjustment-mobile', false);
    await open(seller, 'seller/inventory/ledger?product=' + stock.id);
    await expect(seller.locator('li[data-kind=ADJUST]').filter({ hasText: marker })).toBeVisible();
  });

  await check('Admin tra cứu đúng người, thời điểm, sản phẩm và tồn trước sau', async () => {
    const filter = new URLSearchParams({ q: marker, scopes: 'INVENTORY', actor: 'USER' });
    const rows = await apiCall(auditUrl + '?' + filter, adminSession);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ action: 'INVENTORY.ADJUSTED', product_id: stock.id, actor_id: sellerId, reason: marker,
      old_state: String(stock.on_hand_quantity), new_state: String(stock.on_hand_quantity + 2) });
    expect(Number.isNaN(Date.parse(rows[0].occurred_at))).toBe(false);

    await open(admin, 'admin/audit');
    await admin.getByRole('searchbox', { name: 'Tìm trong nhật ký' }).fill(marker);
    await admin.getByLabel('Nhóm nghiệp vụ').selectOption('inventory');
    await admin.getByLabel('Tác nhân').selectOption('USER');
    await admin.getByRole('button', { name: 'Lọc nhật ký' }).click();
    const detail = admin.getByRole('region', { name: 'Chi tiết bản ghi' });
    await expect(detail.getByText(marker, { exact: true })).toBeVisible();
    await expect(detail.getByText(sellerId, { exact: true })).toBeVisible();
    await expect(detail.getByText('Tồn trước', { exact: true })).toBeVisible();
    expect(await overflowX(admin)).toBeLessThanOrEqual(1);
    await detail.scrollIntoViewIfNeeded();
    await shot(admin, 'operations/audit-mobile', false);
    await admin.setViewportSize({ width: 1440, height: 1000 });
    await expect(detail.getByText(marker, { exact: true })).toBeVisible();
    await shot(admin, 'operations/audit-desktop', false);
    await admin.setViewportSize(viewport);
    await admin.getByRole('searchbox', { name: 'Tìm trong nhật ký' }).fill('Không khớp ' + uuid());
    await admin.getByRole('button', { name: 'Lọc nhật ký' }).click();
    await expect(admin.getByText('Không tìm thấy bản ghi phù hợp.')).toBeVisible();
    await admin.getByRole('button', { name: 'Xóa bộ lọc' }).click();
    await expect(admin.getByRole('region', { name: 'Dòng thời gian kiểm toán' })).toBeVisible();
  });

  await check('Tồn kho rỗng có đường tới biểu mẫu đăng bán', async () => {
    await checkRecovery(seller, 'seller/inventory/adjust', '/seller/inventory', [], 'Chưa có sản phẩm để điều chỉnh.');
    await expect(seller.getByRole('link', { name: 'Đăng sản phẩm' })).toBeVisible();
  });
  await check('Admin tải lại nhật ký sau khi API lỗi và thấy trạng thái rỗng', async () => {
    await checkRecovery(admin, 'admin/audit', auditUrl, [], 'Không tìm thấy bản ghi phù hợp.');
  });
  await check('Admin tải lại hàng đợi hoàn tiền sau khi API lỗi', async () => {
    await checkRecovery(admin, 'admin/refunds', '/operations/refunds', [], 'Không có khoản hoàn nào.');
  });
  await check('Hỗ trợ tải lại hàng đợi khiếu nại khi API lỗi và thấy trạng thái rỗng', async () => {
    await checkRecovery(support, 'operations/cases', '/operations/cases', [], 'Không có hồ sơ trong bộ lọc này.');
  });
  await check('Hỗ trợ tải lại hộp thư khi API lỗi và thấy trạng thái rỗng', async () => {
    await checkRecovery(support, 'operations/conversations', '/operations/conversations', [], 'Không có hội thoại trong bộ lọc này.');
  });
} catch (error) {
  report.ok('Chuẩn bị QA', false, error.message.split('\n')[0]);
} finally {
  writeEvidence('operations-states.json', { checks: report.checks, failed: report.failed });
  await b.close();
}
console.log(`${report.checks.length - report.failed}/${report.checks.length} operations state checks PASS`);
process.exitCode = report.failed ? 1 : 0;
