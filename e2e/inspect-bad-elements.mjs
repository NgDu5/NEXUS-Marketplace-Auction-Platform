import { page, browser, open, login } from './lib.mjs';

const b = await browser();
const seller = await login('seller-a');
const p = await page(b, { width: 390, height: 844, session: seller });

console.log('--- INSPECTING seller/funds ---');
await open(p, 'seller/funds');
const badFunds = await p.evaluate(() => {
  const res = [];
  for (const el of document.querySelectorAll('*')) {
    if (['svg', 'path', 'script', 'style'].includes(el.tagName.toLowerCase())) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.right > window.innerWidth + 1.5) {
      let cur = el.parentElement;
      let scrollAncestor = null;
      while (cur && cur !== document.documentElement) {
        const s = window.getComputedStyle(cur);
        if (['auto', 'scroll', 'hidden'].includes(s.overflowX)) {
          scrollAncestor = { tag: cur.tagName, className: cur.className, overflowX: s.overflowX };
          break;
        }
        cur = cur.parentElement;
      }
      res.push({
        tag: el.tagName,
        right: Math.round(r.right),
        width: Math.round(r.width),
        className: (el.className || '').toString().slice(0, 40),
        text: (el.innerText || '').slice(0, 30).trim(),
        scrollAncestor
      });
    }
  }
  return res;
});

console.log('seller/funds bad elements total:', badFunds.length);
console.log('Sample bad elements:\n', JSON.stringify(badFunds.slice(0, 10), null, 2));

console.log('--- INSPECTING seller/reports ---');
await open(p, 'seller/reports');
const badReports = await p.evaluate(() => {
  const res = [];
  for (const el of document.querySelectorAll('*')) {
    if (['svg', 'path', 'script', 'style'].includes(el.tagName.toLowerCase())) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.right > window.innerWidth + 1.5) {
      let cur = el.parentElement;
      let scrollAncestor = null;
      while (cur && cur !== document.documentElement) {
        const s = window.getComputedStyle(cur);
        if (['auto', 'scroll', 'hidden'].includes(s.overflowX)) {
          scrollAncestor = { tag: cur.tagName, className: cur.className, overflowX: s.overflowX };
          break;
        }
        cur = cur.parentElement;
      }
      res.push({
        tag: el.tagName,
        right: Math.round(r.right),
        width: Math.round(r.width),
        className: (el.className || '').toString().slice(0, 40),
        text: (el.innerText || '').slice(0, 30).trim(),
        scrollAncestor
      });
    }
  }
  return res;
});

console.log('seller/reports bad elements total:', badReports.length);
console.log('Sample bad elements:\n', JSON.stringify(badReports.slice(0, 10), null, 2));

await b.close();
