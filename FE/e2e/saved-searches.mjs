import { apiCall, browser, createApprovedProduct, login, loginThroughPage, open, overflowX, page, Report, shot, sleep, uuid, writeEvidence } from './lib.mjs';

// Creates a product and saves criteria in disposable QA only.
const report = new Report('saved-searches');
const b = await browser();
const key = uuid().slice(0, 7);
const title = 'Máy ảnh nghiệm thu ' + key;
const name = 'Máy ảnh bộ sưu tập ' + key;
const rename = name + ' thập niên 80';
const route = '/me/saved-searches';
const evidence = {};
const assert = (label, condition) => { if (!report.ok(label, condition)) throw new Error(label); };

try {
  const desktop = await page(b);
  const mobile = await page(b, { width: 390, height: 844 });
  const buyer = await loginThroughPage(desktop, 'buyer-a');
  await loginThroughPage(mobile, 'buyer-a');
  const seller = await login('seller-a');
  const other = await login('buyer-b');
  const categories = await apiCall('/categories');
  const camera = categories.find(category => category.code === 'CAMERAS');
  if (!camera) throw new Error('Thiếu danh mục Nhiếp ảnh cổ điển.');

  await open(desktop, 'catalog?q=' + encodeURIComponent(key) + '&category=' + camera.id);
  await desktop.getByLabel('Nghệ nhân hoặc xưởng').fill('hai an');
  await desktop.getByLabel('Thời kỳ hoặc năm').fill('1984');
  await desktop.getByLabel('Giá từ', { exact: true }).fill('120000');
  await desktop.getByLabel('Giá đến', { exact: true }).fill('250000');
  await desktop.getByRole('button', { name: 'Áp dụng' }).click();
  await desktop.getByRole('link', { name: 'Lưu bộ lọc này' }).click();
  const add = desktop.getByRole('form', { name: 'Lưu tìm kiếm' });
  assert('Bộ lọc danh mục điền sẵn trong biểu mẫu lưu', await add.getByLabel('Thời kỳ hoặc năm').inputValue() === '1984'
    && await add.getByLabel('Nghệ nhân hoặc xưởng').inputValue() === 'hai an');
  await add.getByLabel('Tên tìm kiếm').fill(name);
  await add.getByRole('button', { name: 'Lưu tìm kiếm' }).click();
  const saved = desktop.getByRole('listitem').filter({ has: desktop.getByRole('link', { name, exact: true }) });
  await saved.getByText('Đang nhận thông báo').waitFor();
  const savedId = (await apiCall(route, buyer)).find(item => item.name === name).id;
  evidence.savedId = savedId;
  const crossAccount = await apiCall(route + '/' + savedId + '/alerts', { ...other, method: 'PATCH', body: { alerts: false } }).catch(error => error);
  assert('Tìm kiếm chỉ chủ sở hữu được sửa', crossAccount.status === 404);

  await saved.getByRole('button', { name: 'Chỉnh sửa' }).click();
  const editor = desktop.getByRole('form', { name: 'Chỉnh tìm kiếm' });
  await editor.getByLabel('Tên tìm kiếm').fill(rename);
  await editor.getByRole('button', { name: 'Lưu tìm kiếm' }).click();
  const row = desktop.getByRole('listitem').filter({ has: desktop.getByRole('link', { name: rename, exact: true }) });
  await row.getByRole('link', { name: rename, exact: true }).waitFor();
  const criteria = (await apiCall(route, buyer)).find(item => item.id === savedId).filters;
  // A second matching saved search must not generate a second inbox entry.
  const duplicate = await apiCall(route, { ...buyer, method: 'POST', body: { name: name + ' trùng bộ lọc', filters: criteria, alerts: true } });
  const product = await createApprovedProduct(seller, {
    categoryId: camera.id, title, description: 'Dữ liệu thử quy trình tìm kiếm hiện vật.',
    condition: 'USED', price: '200000', status: 'ACTIVE', initialQuantity: 1, attributes: { brand: 'Hải An', year: '1984' },
  });
  evidence.productId = product.id;
  const productUrl = await row.getByRole('link', { name: rename, exact: true }).getAttribute('href');
  await row.getByRole('link', { name: rename, exact: true }).click();
  // The same results were cached empty before the product existed; reload to read the current list.
  await desktop.reload({ waitUntil: 'domcontentloaded' });
  await desktop.getByText(title, { exact: true }).first().waitFor();
  assert('Mở lại tìm kiếm đã lưu và thấy hiện vật phù hợp', productUrl.includes('maker=hai+an') && productUrl.includes('period=1984'));

  let alerts = [];
  for (let attempt = 0; attempt < 20; attempt++) {
    alerts = (await apiCall('/me/notifications', buyer)).filter(item => item.kind === 'SAVED_SEARCH_MATCH' && item.entity_id === product.id);
    if (alerts.length) break;
    await sleep(1000);
  }
  assert('Hai tìm kiếm trùng điều kiện chỉ tạo một thông báo', alerts.length === 1);
  assert('Tài khoản khác không nhận cùng thông báo', !(await apiCall('/me/notifications', other)).some(item => item.entity_id === product.id));
  await open(desktop, 'notifications');
  const alert = desktop.getByText(title, { exact: true });
  await alert.waitFor();
  await alert.locator('xpath=ancestor::li').getByRole('button', { name: 'Xem chi tiết' }).click();
  await desktop.waitForURL(url => url.hash === '#/products/' + product.id);
  assert('Thông báo mở đúng hồ sơ hiện vật', desktop.url().endsWith('#/products/' + product.id));

  await open(desktop, 'saved-searches');
  await open(mobile, 'saved-searches');
  await mobile.getByRole('link', { name: rename, exact: true }).waitFor();
  assert('Danh sách không tràn ngang ở 390 px', (await overflowX(mobile)) <= 0);
  await shot(desktop, 'saved-searches/desktop');
  await shot(mobile, 'saved-searches/mobile');
  await row.getByRole('button', { name: 'Tạm dừng thông báo' }).click();
  await row.getByText('Thông báo đã tạm dừng').waitFor();
  await row.getByRole('button', { name: 'Xóa', exact: true }).click();
  await row.getByRole('button', { name: 'Xác nhận xóa' }).click();
  await row.getByRole('link', { name: rename, exact: true }).waitFor({ state: 'hidden' });
  assert('Đổi tên, tạm dừng và xóa được trên giao diện', !(await apiCall(route, buyer)).some(item => item.id === savedId));
  await apiCall(route + '/' + duplicate.id, { ...buyer, method: 'DELETE' });
} catch (error) {
  report.ok('Hoàn thành kịch bản tìm kiếm đã lưu', false, error.message.split('\n').slice(0, 4).join(' '));
} finally {
  await b.close();
  writeEvidence('saved-searches.json', { report: report.checks, ...evidence });
}
process.exitCode = report.failed ? 1 : 0;
