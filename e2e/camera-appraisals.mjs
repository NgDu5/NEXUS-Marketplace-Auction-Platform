import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { apiCall, browser, FE, loginThroughPage, open, overflowX, page, Report, ROOT, shot, uuid, writeEvidence } from './lib.mjs';

const report = new Report('camera-appraisals');
const b = await browser();
const tag = uuid().slice(0, 8);
const image = join(ROOT, 'FE', 'public', 'assets', 'stitch', 'camera.webp');
const write = (session, path, body, method = 'POST') => apiCall(path, { ...session, method, body, key: uuid() });
const status = promise => promise.then(() => 200, error => error.status);
const assert = (label, passed) => { if (!report.ok(label, passed)) throw new Error(label); };
const click = (page, name) => page.getByRole('button', { name, exact: true }).click();
let phase = 'Đăng nhập';

async function upload(session, endpoint) {
  const form = new FormData();
  form.append('file', new Blob([readFileSync(image)], { type: 'image/webp' }), 'camera.webp');
  const response = await fetch(FE + '/api/v1' + endpoint, { method: 'POST', headers: { Authorization: 'Bearer ' + session.token }, body: form });
  if (!response.ok) throw new Error('Tải ảnh HTTP ' + response.status);
  return response.json();
}

try {
  const sellerPage = await page(b, { width: 390, height: 844 });
  const staffPage = await page(b, { width: 1280, height: 900 });
  const buyerPage = await page(b, { width: 390, height: 844 });
  const adminPage = await page(b);
  const [seller, support, buyer, admin] = await Promise.all([
    loginThroughPage(sellerPage, 'seller-a'), loginThroughPage(staffPage, 'support'),
    loginThroughPage(buyerPage, 'buyer-a'), loginThroughPage(adminPage, 'admin'),
  ]);
  const cameras = (await apiCall('/categories')).find(item => item.code === 'CAMERAS');
  const photo = (await upload(seller, '/seller/media')).url;
  const product = await write(seller, '/seller/products', {
    categoryId: cameras.id, title: 'Máy ảnh cổ điển thử ' + tag, description: 'Máy ảnh mẫu chỉ dùng để kiểm thử hồ sơ.',
    condition: 'USED', price: '2100000', image: photo, status: 'ACTIVE', saleMode: 'FIXED_PRICE', initialQuantity: 2,
  });
  const own = '/seller/products/' + product.id + '/dossier';
  const publicPath = '/products/' + product.id + '/dossier';
  const operations = '/operations/moderation/dossier-appraisals';
  const exactSerial = 'TEST-CAM-9143';

  phase = 'Người bán lập hồ sơ máy ảnh';
  await open(sellerPage, 'seller/products/' + product.id + '/edit?dossier=1');
  await sellerPage.reload({ waitUntil: 'domcontentloaded' });
  const form = sellerPage.getByTestId('dossier-editor');
  await form.waitFor();
  for (const [field, value] of Object.entries({
    maker: 'Nexus Labs', period: '1978', material: 'Thân kim loại', dimensions: '140 × 90 × 40 mm',
    conditionDescription: 'Máy ảnh mẫu và có dấu hiệu sử dụng.', cameraModel: 'Nexus F-1',
    serialNumber: exactSerial, bodyCondition: 'Thân máy có xước nhỏ.', lensCondition: 'Ống kính không kèm thân máy.',
  })) await form.locator('[name=' + field + ']').fill(value);
  await form.getByLabel('Tải ảnh mặt trước', { exact: true }).setInputFiles(image);
  await form.getByAltText('Mặt trước', { exact: true }).waitFor();
  await form.getByLabel('Tải ảnh đáy hiện vật', { exact: true }).setInputFiles(image);
  await form.getByAltText('Đáy hiện vật', { exact: true }).waitFor();
  await form.getByLabel('Tải ảnh tài liệu nguồn gốc', { exact: true }).setInputFiles(image);
  await form.getByRole('button', { name: 'Mở tài liệu 1', exact: true }).waitFor();
  await click(form, 'Lưu hồ sơ');
  await form.getByText('Đã lưu hồ sơ hiện vật').waitFor();
  const current = await apiCall(own, seller);
  const draft = { ...current };
  delete draft.checkedAt;
  assert('Người bán khai model và giữ số sê-ri đầy đủ', current.cameraModel === 'Nexus F-1' && current.serialNumber === exactSerial);
  assert('Hồ sơ chưa công khai trước kiểm duyệt', await status(apiCall(publicPath)) === 404);
  await write(seller, '/seller/products/' + product.id + '/submit');
  await write(support, '/operations/moderation/products/' + product.id + '/approve', { reason: '' });
  const publicDossier = await apiCall(publicPath);
  assert('Khách thấy model, số sê-ri che và số tài liệu', publicDossier.cameraModel === current.cameraModel
    && publicDossier.serialNumber.endsWith('9143') && !publicDossier.serialNumber.includes('TEST')
    && publicDossier.evidenceCount === 1 && !publicDossier.evidenceIds);

  phase = 'Gửi và xử lý yêu cầu qua giao diện';
  await sellerPage.reload({ waitUntil: 'domcontentloaded' });
  await click(sellerPage, 'Gửi yêu cầu cho bản ' + current.revision);
  await sellerPage.getByText('Bản ' + current.revision + ' · Chờ tiếp nhận', { exact: true }).waitFor();
  const [request] = await apiCall(own + '/appraisals', seller);
  assert('Người mua không vào được hàng đợi giám định', [401, 403, 404].includes(await status(apiCall(operations, buyer))));

  await open(staffPage, 'operations/dossier-appraisals');
  const row = staffPage.getByTestId('appraisal-row').filter({ hasText: product.title });
  await row.getByText('Xem bản hồ sơ đã gửi', { exact: true }).click();
  await row.getByText(exactSerial, { exact: true }).waitFor();
  await click(row, 'Mở tài liệu 1');
  await row.getByAltText('Ảnh tài liệu 1').waitFor();
  await click(row, 'Tiếp nhận yêu cầu');
  await row.getByRole('button', { name: 'Lưu kết luận', exact: true }).waitFor();
  assert('Chỉ nhân viên đã tiếp nhận được ghi kết luận', [403, 409].includes(await status(
    write(admin, operations + '/' + request.id + '/complete', { outcome: 'INCONCLUSIVE', note: 'Tài liệu mẫu chưa đủ căn cứ.' }))));
  const note = 'Model và tình trạng mô tả phù hợp với giấy tờ mẫu đã đối chiếu.';
  await row.getByRole('combobox', { name: 'Kết luận' }).selectOption('CONSISTENT');
  await row.getByRole('textbox', { name: 'Ghi chú công khai' }).fill(note);
  await click(row, 'Lưu kết luận');
  await row.getByText(note, { exact: true }).waitFor();
  await shot(staffPage, 'camera/kiem-dinh-noi-bo');

  phase = 'Đối chiếu công khai và lịch sử phiên bản';
  await open(buyerPage, 'products/' + product.id);
  await buyerPage.getByText('Kết quả kiểm tra hồ sơ nội bộ', { exact: true }).waitFor();
  assert('Kết luận hiện ở đúng bản công khai trên 390 px', await overflowX(buyerPage) <= 1
    && await buyerPage.getByText(exactSerial, { exact: true }).count() === 0
    && (await apiCall(publicPath)).appraisal?.outcome === 'CONSISTENT');
  await shot(buyerPage, 'camera/ho-so-cong-khai-di-dong');
  const body = { items: [{ productId: product.id, quantity: 1 }], addressId: (await apiCall('/me/addresses', buyer)).find(a => a.is_default).id };
  const quote = await write(buyer, '/checkout/quote', body);
  const order = await write(buyer, '/checkout', { ...body, quoteReference: quote.quoteReference });
  const orderDossiers = '/orders/' + order.id + '/dossiers';
  const before = (await apiCall(orderDossiers, buyer))[0].dossier;
  assert('Đơn chưa thanh toán giữ kết quả đúng bản và che sê-ri', before.revision === current.revision
    && before.appraisal.note === note && before.serialNumber !== exactSerial);
  const updated = await write(seller, own, { ...draft, bodyCondition: 'Mô tả thân máy đã sửa sau khi có kết luận.' }, 'PUT');
  await write(admin, '/operations/moderation/products/' + product.id + '/approve', { reason: '' });
  const newer = await apiCall(publicPath);
  const historic = (await apiCall(orderDossiers, buyer))[0].dossier;
  assert('Kết luận cũ chỉ gắn với bản đã kiểm tra và đơn cũ', newer.revision === updated.revision && !newer.appraisal
    && historic.revision === current.revision && historic.appraisal?.note === note);
} catch (error) {
  report.ok(phase, false, error.message.split('\n').slice(0, 4).join(' '));
} finally {
  writeEvidence('camera-appraisals.json', { checks: report.checks });
  await b.close();
}
process.exitCode = report.failed ? 1 : 0;
