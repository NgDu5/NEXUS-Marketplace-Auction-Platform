import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = process.argv[2] ?? 'http://127.0.0.1:38080';
const here = dirname(fileURLToPath(import.meta.url));
const spec = await (await fetch(base + '/v3/api-docs')).json();
const outDir = join(here, '..', 'docs', 'api');
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'openapi.json'), JSON.stringify(spec, null, 2) + '\n');

const groups = new Map();
let count = 0;
for (const [path, ops] of Object.entries(spec.paths)) {
  for (const [method, op] of Object.entries(ops)) {
    if (!['get', 'post', 'put', 'patch', 'delete'].includes(method)) continue;
    const tag = op.tags?.[0] ?? 'Khác';
    const idem = (op.parameters ?? []).some((p) => p.name === 'Idempotency-Key') ? 'có' : '';
    if (!groups.has(tag)) groups.set(tag, []);
    groups.get(tag).push(`| ${method.toUpperCase()} | \`${path}\` | ${idem} |`);
    count++;
  }
}
const md = [
  '# Danh sách endpoint (`/api/v1`)', '',
  `Sinh từ OpenAPI của backend đang chạy (${count} thao tác) bằng \`scripts/gen-api-docs.mjs\`; tài liệu tương tác ở \`/swagger-ui.html\`, JSON ở \`/v3/api-docs\` (bản chụp: \`../docs/api/openapi.json\`).`,
  'Một tài khoản có đúng một vai trò; quyền cụ thể do service kiểm tra từ RBAC trong DB ở mọi request. Lỗi trả `application/problem+json` với `code` và `requestId`. Tiền là số nguyên VND dạng chuỗi.', '',
  ...[...groups.entries()].sort(([a], [b]) => a.localeCompare(b, 'vi')).flatMap(([tag, rows]) => [`### ${tag}`, '', '| Method | Path | Idempotency-Key |', '| --- | --- | --- |', ...rows.sort(), '']),
];
writeFileSync(join(here, '..', 'docs', 'api-endpoints.md'), md.join('\n'));
console.log(`${count} operations in ${groups.size} groups`);
