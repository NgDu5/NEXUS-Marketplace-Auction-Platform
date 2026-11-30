import { chromium } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { FE, login, outPath, writeEvidence, EVIDENCE_DIR, ensureLiveAuction } from './lib.mjs';

const quick = process.argv.includes('--quick');
const WINDOWS = quick ? [1280] : [1024, 1280, 1366, 1440, 1920];
const ZOOMS = quick ? [1] : [1, 1.25];
const results = []; let failures = 0;
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); if (!ok) failures++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`); };

const launch = () => chromium.launch({ ...(process.env.NEXUS_BROWSER_CHANNEL ? { channel: process.env.NEXUS_BROWSER_CHANNEL } : {}), ...(process.env.NEXUS_CHROME ? { executablePath: process.env.NEXUS_CHROME } : {}) });

async function inspect(p, label, { grid = false, maxCards = Infinity, expectCards = 0 } = {}) {
  const css = await p.evaluate(() => window.innerWidth);
  const info = await p.evaluate(async ({ grid }) => {
    await document.fonts.ready;
    const q = (s) => Array.from(document.querySelectorAll(s));
    const unnamed = q('a[href],button,[role=button],input:not([type=hidden]),select,textarea').filter((el) => {
      if (el.closest('[inert],[aria-hidden=true]')) return false;
      const name = (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title') || el.innerText || el.value || '').trim();
      const labelled = el.labels && el.labels.length > 0 && Array.from(el.labels).some((l) => l.innerText.trim());
      const imgAlt = el.querySelector('img[alt]:not([alt=""])');
      return !name && !labelled && !imgAlt && el.getClientRects().length > 0;
    }).map((el) => el.outerHTML.slice(0, 120));
    const broken = q('img').filter((i) => i.complete && i.naturalWidth === 0 && i.getClientRects().length > 0).map((i) => i.currentSrc.slice(-60));
    let cols = null, cards = [], ratios = [], rowCounts = [];
    if (grid) {
      const g = document.querySelector('[data-testid=product-grid]');
      if (g) {
        const kids = Array.from(g.children);
        cards = kids.map((k) => k.getBoundingClientRect());
        const tops = [...new Set(cards.map((c) => Math.round(c.top)))].sort((a, b) => a - b);
        rowCounts = tops.map((t) => cards.filter((c) => Math.round(c.top) === t).length);
        cols = getComputedStyle(g).gridTemplateColumns.split(' ').length;
        ratios = kids.map((k) => { const a = k.querySelector('a[aria-label] img, a img'); if (!a) return null; const r = a.getBoundingClientRect(); return { box: +(r.width / r.height).toFixed(2), natural: a.naturalWidth && a.naturalHeight ? +(a.naturalWidth / a.naturalHeight).toFixed(2) : null, fit: getComputedStyle(a).objectFit }; });
      }
    }
    const text = document.body.innerText;
    return {
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, unnamed, broken, cols, nCards: cards.length, rowCounts, ratios,
      fontsOk: document.fonts.check('16px "Be Vietnam Pro"') || document.fonts.check('16px "Noto Serif"'), salon: /Midnight Salon/i.test(text), preview: !!document.querySelector('a[href*="design-preview"]'), sku: /\bSKU\b/.test(document.querySelector('[data-testid=product-grid]')?.innerText ?? ''),
      mobileBar: !!document.querySelector('nav[aria-label="Điều hướng dưới"]'),
    };
  }, { grid });
  const tag = `${label} @${css}px`;
  check(`${tag}: no horizontal page scroll`, info.overflow <= 1, `overflow ${info.overflow}`);
  check(`${tag}: every interactive control has an accessible name`, info.unnamed.length === 0, info.unnamed.slice(0, 3).join(' | '));
  check(`${tag}: no broken images`, info.broken.length === 0, info.broken.join(','));
  check(`${tag}: no bottom nav / Midnight Salon / design-preview link in the app chrome`, !info.mobileBar && !info.salon && !info.preview);
  if (grid) {
    const want = css >= 1024 ? 3 : css >= 640 ? 2 : 1;
    check(`${tag}: product grid has ${want} columns`, info.cols === want, `computed ${info.cols}`);
    check(`${tag}: cards fill rows of ${want} (no row wider than ${want})`, info.rowCounts.length > 0 && Math.max(...info.rowCounts) === Math.min(want, info.nCards) && info.rowCounts.slice(0, -1).every((n) => n === want), `rows ${JSON.stringify(info.rowCounts)}`);
    if (maxCards !== Infinity) check(`${tag}: at most ${maxCards} cards`, info.nCards <= maxCards && info.nCards >= expectCards, `${info.nCards} cards`);
    check(`${tag}: card images keep ~4:3 and cover (no stretching)`, info.ratios.filter(Boolean).every((r) => Math.abs(r.box - 4 / 3) < 0.08 && r.fit === 'cover'), JSON.stringify(info.ratios.filter(Boolean).slice(0, 2)));
    check(`${tag}: no SKU on buyer cards`, !info.sku);
  }
  return info;
}

const browser = await launch();
const sessions = {};
for (const who of ['buyer-a', 'seller-a', 'support', 'admin']) sessions[who] = await login(who);
const live = await ensureLiveAuction(await login('seller-b'), 3600);
try {
  for (const zoom of ZOOMS) for (const win of WINDOWS) {
    const css = Math.round(win / zoom);
    const ctx = await browser.newContext({ viewport: { width: css, height: Math.round(900 / zoom) }, deviceScaleFactor: zoom, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
    const tag = `${win}px zoom ${Math.round(zoom * 100)}%`;
    const open = async (p, route) => { await p.goto(FE + '/#/' + route, { waitUntil: 'domcontentloaded' }); await p.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600); };
    const shot = (p, name) => p.screenshot({ path: outPath(`layout/${win}-z${Math.round(zoom * 100)}/${name}.png`), fullPage: true });
    const p = await ctx.newPage();
    await open(p, ''); await p.waitForSelector('[data-testid=product-grid] [data-testid=product-card]', { timeout: 10000 }).catch(() => {});
    await inspect(p, `home ${tag}`, { grid: true, maxCards: 6, expectCards: 1 }); await shot(p, 'home');
    await open(p, 'catalog'); await p.waitForSelector('[data-testid=product-card]', { timeout: 10000 }).catch(() => {});
    await inspect(p, `catalog ${tag}`, { grid: true }); await shot(p, 'catalog');
    await open(p, 'login'); await inspect(p, `login ${tag}`); await shot(p, 'login');
    const demoHint = await p.evaluate(() => /nexus-demo\.invalid|NexusDemo/i.test(document.body.innerText) || Array.from(document.querySelectorAll('input')).some((i) => i.value));
    check(`login ${tag}: no demo credentials shown or prefilled outside demo mode`, !demoHint);
    await open(p, 'register'); await inspect(p, `register ${tag}`); await shot(p, 'register');
    await open(p, 'register?type=seller'); await inspect(p, `register-seller ${tag}`); await shot(p, 'register-seller');
    await open(p, 'auctions'); await inspect(p, `auctions ${tag}`); await shot(p, 'auctions');
    {
      const c3 = await browser.newContext({ viewport: { width: css, height: Math.round(900 / zoom) }, deviceScaleFactor: zoom, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
      await c3.addInitScript(([t, id]) => { sessionStorage.setItem('nexus.session', t); sessionStorage.setItem('nexus.sessionId', id); }, [sessions['buyer-a'].token, sessions['buyer-a'].sessionId]);
      const room = await c3.newPage();
      await open(room, 'auctions/' + live.id);
      await room.getByTestId('bid-input').first().waitFor({ state: 'attached', timeout: 15000 }).catch(() => {});
      await inspect(room, `active-auction-room ${tag}`); await shot(room, 'auction-room');
      const box = await room.getByTestId('bid-form').getByRole('button', { name: /đặt giá/i }).last().boundingBox().catch(() => null);
      check(`active-auction-room ${tag}: the bid input is visible and its submit button sits inside the viewport`, (await room.getByTestId('bid-input').first().isVisible()) && !!box && box.x >= 0 && box.x + box.width <= css + 1, JSON.stringify(box));
      await c3.close();
    }
    if (zoom === 1 && (win === 1280 || win === 1024 || win === 1920 || win === 1440)) {
      for (const [who, routes] of [['buyer-a', ['wallet', 'cart', 'orders', 'notifications']], ['seller-a', ['seller/products', 'seller/products/new', 'seller/inventory', 'seller/auctions/new']], ['support', ['operations']], ['admin', ['admin/users']]]) {
        const c2 = await browser.newContext({ viewport: { width: css, height: 900 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
        await c2.addInitScript(([t, id]) => { sessionStorage.setItem('nexus.session', t); sessionStorage.setItem('nexus.sessionId', id); }, [sessions[who].token, sessions[who].sessionId]);
        const q = await c2.newPage();
        for (const r of routes) { await open(q, r); await inspect(q, `${who}:${r} ${tag}`); await shot(q, who + '-' + r.replace(/\//g, '_')); }
        await c2.close();
      }
    }
    await ctx.close();
  }
} finally { await browser.close(); }
console.log(`\n${results.length - failures}/${results.length} checks passed`);
mkdirSync(join(EVIDENCE_DIR, 'logs'), { recursive: true });
writeEvidence('layout-sweep.json', { fe: FE, windows: WINDOWS, zooms: ZOOMS, failures, results });
writeFileSync(join(EVIDENCE_DIR, 'logs', 'layout-sweep.log'), results.map((r) => `${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? ' — ' + r.detail : ''}`).join('\n') + '\n');
process.exit(failures ? 1 : 0);
