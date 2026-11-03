import { readFileSync } from 'node:fs';
import { browser, page, open, shot, Report, writeEvidence } from './lib.mjs';
const entries = JSON.parse(readFileSync(new URL('../src/stitch/generated/entries.json', import.meta.url)));
const shots = process.argv.includes('--shots');
const report = new Report('preview-sweep');
const b = await browser();
const results = [];
for (const [w, h, tag] of [[1440, 1000, 'd'], [390, 844, 'm']]) {
  const p = await page(b, { width: w, height: h });
  const api = []; p.on('request', (r) => { if (r.url().includes('/api/')) api.push(r.method() + ' ' + r.url()); });
  for (const e of entries) {
    p.errors.length = 0; api.length = 0;
    await open(p, 'design-preview/' + e.id);
    const info = await p.evaluate(() => ({
      root: !!document.querySelector('.stitch-screen, [data-preview-id] img, img[src^="/assets/stitch/"]'),
      iframes: document.querySelectorAll('iframe').length,
      brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')),
      banner: /UI preview|Xem trước|Ảnh tài sản/.test(document.body.innerText),
    }));
    results.push({ id: e.id, viewport: tag, ...info, errors: [...p.errors], api: [...api] });
    report.ok(`${tag} ${e.id}`, info.root && !info.iframes && !info.brokenImages.length && info.banner && !p.errors.length && !api.length, [...p.errors, ...api, ...info.brokenImages.map((s) => 'broken ' + s), info.root ? '' : 'no root', info.banner ? '' : 'no banner'].filter(Boolean).join(' | '));
    if (shots && tag === (e.viewport === 'mobile' ? 'm' : 'd')) await shot(p, 'preview/' + e.id, true);
  }
  await p.context().close();
}
await b.close();
writeEvidence('preview-sweep.json', { at: new Date().toISOString(), failed: report.failed, results });
console.log(`\n${report.checks.length - report.failed}/${report.checks.length} preview checks PASS`);
process.exit(report.failed ? 1 : 0);
