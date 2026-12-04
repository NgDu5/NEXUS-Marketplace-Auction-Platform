import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const entries = JSON.parse(readFileSync(new URL('src/stitch/generated/entries.json', root)));
const manifest = JSON.parse(readFileSync(new URL('src/stitch/generated/manifest.json', root)));
const src = readFileSync(new URL('src/stitch/screenMap.ts', root), 'utf8');
const map = {};
for (const line of src.split('\n')) {
  const id = line.match(/^ {2}([a-z0-9_]+): /)?.[1]; if (!id) continue;
  const g = (k) => line.match(new RegExp(k + ": '([^']*)'"))?.[1] ?? '';
  map[id] = line.includes(": P('") ? { functional: 'PREVIEW', note: line.match(/P\('(.*)'\)/)?.[1] ?? '' } : { route: g('route'), component: g('component'), flow: g('flow'), functional: g('functional'), note: g('note') };
}
const missing = entries.filter((e) => !map[e.id]).map((e) => e.id);
if (missing.length) throw new Error('screenMap missing: ' + missing.join(', '));
const imagesFor = (id) => Object.values(manifest.images).filter((i) => i.screens.includes(id));
const fallbackCount = (id) => imagesFor(id).filter((i) => /^missing/.test(i.rule)).length;
const rows = entries.map((e, n) => {
  const m = map[e.id]; const full = manifest.entries.find((x) => x.id === e.id);
  return { n: n + 1, id: e.id, label: e.label, kind: e.kind, viewport: e.viewport, group: e.group, status: m.functional, flow: m.flow ?? '', route: m.route !== undefined && m.route !== '' ? '#/' + m.route : m.route === '' ? '#/' : '', component: m.component ?? '', preview: '#/design-preview/' + e.id, source: full?.source?.html ?? full?.source?.image ?? '', sha256: full?.source?.htmlSha256 ?? full?.source?.pngSha256 ?? '', imageFallbacks: fallbackCount(e.id), note: m.note };
});
const csvCell = (v) => /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v);
const cols = Object.keys(rows[0]);
writeFileSync(new URL('../handoff/final/screen-map.csv', root), '﻿' + [cols.join(','), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))].join('\r\n') + '\r\n');
const count = (s) => rows.filter((r) => r.status === s).length;
const md = [
  '# Screen map — 90 mục Stitch → React',
  '',
  `Sinh tự động bởi \`FE/scripts/screen-map.mjs\` từ \`FE/src/stitch/screenMap.ts\` và \`FE/src/stitch/generated/manifest.json\` (${new Date().toISOString().slice(0, 10)}). Bản CSV: [screen-map.csv](screen-map.csv).`,
  '',
  'Mọi mục HTML đều là **component React sinh từ export Stitch** (không iframe, không raw HTML, không Tailwind CDN), xem tại `#/design-preview/<id>`. Trong preview mọi click/submit bị chặn và báo “UI preview — chưa triển khai nghiệp vụ”; không gọi API. 4 ảnh tài sản được dùng làm asset local và có trang xem tại cùng route.',
  '',
  '| Trạng thái | Số mục | Ý nghĩa |', '|---|---:|---|',
  `| FUNCTIONAL | ${count('FUNCTIONAL')} | Route React thật dựng lại bố cục với dữ liệu API thật |`,
  `| FUNCTIONAL_SUBSET | ${count('FUNCTIONAL_SUBSET')} | Route thật; khối ngoài sáu flow vẫn hiển thị nhưng gắn nhãn “Xem trước · chưa triển khai” |`,
  `| STATE_VARIANT | ${count('STATE_VARIANT')} | Trạng thái của màn chức năng (render từ status thật) |`,
  `| PREVIEW | ${count('PREVIEW')} | Chỉ preview — ngoài phạm vi sáu flow |`,
  `| DESIGN_REFERENCE | ${count('DESIGN_REFERENCE')} | Bảng design system (nguồn token) |`,
  `| IMAGE_ASSET | ${count('IMAGE_ASSET')} | Ảnh tài sản dùng làm asset local |`,
  `| **Tổng** | **${rows.length}** | ${rows.filter((r) => r.kind === 'html').length} HTML + ${rows.filter((r) => r.kind === 'image').length} ảnh |`,
  '',
  '| # | Mục Stitch | VP | Trạng thái | Flow | Route chức năng | Preview | Ảnh fallback | Ghi chú |', '|---:|---|---|---|---|---|---|---:|---|',
  ...rows.map((r) => `| ${r.n} | ${r.label.replace(/\|/g, '/')}<br><sub>\`${r.id}\`</sub> | ${r.viewport === 'mobile' ? 'mobile' : 'desktop'} | ${r.status} | ${r.flow} | ${r.route ? '`' + r.route + '`' : '—'} | \`${r.preview}\` | ${r.imageFallbacks || ''} | ${r.note.replace(/\|/g, '/')} |`),
  '',
].join('\n');
writeFileSync(new URL('../handoff/final/screen-map.md', root), md);
console.log('screen-map:', rows.length, 'entries', Object.fromEntries(['FUNCTIONAL', 'FUNCTIONAL_SUBSET', 'STATE_VARIANT', 'PREVIEW', 'DESIGN_REFERENCE', 'IMAGE_ASSET'].map((s) => [s, count(s)])));
