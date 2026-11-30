import { readFile } from 'node:fs/promises';

const base = (process.argv[2] ?? 'http://127.0.0.1:38080') + '/api/v1';
const password = process.argv[3] ?? process.env.NEXUS_DEMO_PASSWORD;
if (!password) { console.error('Pass the demo password as the 2nd argument or NEXUS_DEMO_PASSWORD.'); process.exit(2); }

const call = async (method, path, token, body, key) => {
  const res = await fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(key ? { 'Idempotency-Key': key } : {}) }, body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${typeof json === 'string' ? json : JSON.stringify(json)}`);
  return json;
};
// the platform only accepts pictures a seller uploaded, so the sample pictures of the front end are uploaded first
const PUBLIC = new URL('../../FE/public', import.meta.url);
const upload = async (token, image) => {
  const form = new FormData();
  form.append('file', new Blob([await readFile(new URL('.' + image, PUBLIC + '/'))], { type: 'image/webp' }), image.split('/').pop());
  const res = await fetch(base + '/seller/media', { method: 'POST', headers: { Authorization: 'Bearer ' + token }, body: form });
  if (!res.ok) throw new Error(`upload ${image} -> ${res.status} ${await res.text()}`);
  return (await res.json()).url;
};
const login = async (who) => (await call('POST', '/auth/login', null, { email: who + '@nexus-demo.invalid', password })).token;

const LISTINGS = [
  ['seller-a', 'Bình gốm lam men rạn', 'CERAMICS', 'Bình gốm thủ công, men lam rạn tự nhiên, cao 28 cm. Đã kiểm tra, không sứt mẻ.', 'USED', '3200000', 2, '/assets/stitch/remote/b131f4839e5fa1ae.webp'],
  ['seller-a', 'Đĩa sơn mài khảm trai', 'CERAMICS', 'Đĩa trang trí sơn mài khảm trai, đường kính 32 cm, hoàn thiện thủ công.', 'NEW', '1850000', 3, '/assets/stitch/remote/f39a0b9767e0e56b.webp'],
  ['seller-a', 'Tranh khắc gỗ làng nghề', 'CERAMICS', 'Tranh khắc gỗ in tay trên giấy dó, khung gỗ thông, một bản duy nhất.', 'NEW', '2400000', 1, '/assets/stitch/remote/e37a6b4f7c2f3106.webp'],
  ['seller-b', 'Máy ảnh phim Leica M3', 'CAMERAS', 'Thân máy Leica M3 hoạt động tốt, màn trập chính xác, kèm dây đeo da.', 'USED', '28500000', 1, '/assets/stitch/remote/985646b3728cf41f.webp'],
  ['seller-b', 'Đồng hồ Omega cổ', 'CAMERAS', 'Đồng hồ cơ Omega thập niên 60, máy chạy ổn định, mặt kính nguyên bản.', 'USED', '14900000', 1, '/assets/stitch/remote/992200249405ffb8.webp'],
  ['seller-b', 'Ống kính Summicron 50mm', 'CAMERAS', 'Ống kính Summicron 50 mm f/2, kính trong, ngàm M, kèm nắp trước và sau.', 'USED', '19800000', 2, '/assets/stitch/remote/693e3414294336ef.webp'],
  ['seller-b', 'Dây da bò thuộc tay', 'LEATHER', 'Dây đeo máy ảnh bằng da bò thuộc thực vật, khâu tay, màu nâu mật ong.', 'NEW', '980000', 5, '/assets/stitch/strap.webp'],
  ['seller-a', 'Bát gốm men tro', 'CERAMICS', 'Bát gốm men tro nung củi, mỗi chiếc một sắc men, đường kính 14 cm.', 'NEW', '760000', 6, '/assets/stitch/bowl.webp'],
];

const categories = await call('GET', '/categories');
const category = (code) => categories.find((c) => c.code === code)?.id ?? (() => { throw new Error('Missing category ' + code); })();
const tokens = {};
for (const [i, [seller, title, cat, description, condition, price, qty, image]] of LISTINGS.entries()) {
  tokens[seller] ??= await login(seller);
  const key = 'seed-demo-listing-' + (i + 1);
  tokens[seller + ':titles'] ??= new Set((await call('GET', '/seller/products', tokens[seller])).map((x) => x.title));
  if (tokens[seller + ':titles'].has(title)) { console.log('exists, skipped:', title); continue; }
  const p = await call('POST', '/seller/products', tokens[seller], { categoryId: category(cat), title, description, condition, price, image: await upload(tokens[seller], image), status: 'ACTIVE', saleMode: 'FIXED_PRICE', initialQuantity: qty }, key);
  if (p.moderation_status === 'DRAFT') await call('POST', `/seller/products/${p.id}/submit`, tokens[seller]).catch((e) => console.warn('submit:', e.message));
  console.log(`${p.sku_code}  ${title}  (${seller}, stock ${qty})`);
}
const support = await login('support');
const queue = await call('GET', '/operations/moderation/products?status=PENDING', support);
for (const row of queue.filter((r) => LISTINGS.some((l) => l[1] === r.title))) {
  await call('POST', `/operations/moderation/products/${row.id}/approve`, support, { reason: 'Hiện vật đúng mô tả (dữ liệu demo).' });
  console.log('approved', row.title);
}
