import { login, browser, page, open, shot, Report, writeEvidence } from './lib.mjs';

const R = new Report('a11y-drawer');
const roles = [['buyer-a', 'orders'], ['seller-a', 'seller/products'], ['support', 'operations'], ['admin', 'admin/users']];
const b = await browser();
const rows = [];
const state = (p) => p.evaluate(() => {
  const a = document.activeElement; const r = a?.getBoundingClientRect();
  const aside = document.getElementById('workspace-drawer');
  return { tag: a?.tagName, label: a?.getAttribute('aria-label') ?? a?.textContent?.trim().slice(0, 30), inAside: !!aside?.contains(a), x: r ? Math.round(r.x) : null, w: r ? Math.round(r.width) : null, onScreen: !!r && r.right > 0 && r.x < innerWidth && r.width > 0,
    expanded: document.querySelector('[aria-controls="workspace-drawer"]')?.getAttribute('aria-expanded'), role: aside?.getAttribute('role'), modal: aside?.getAttribute('aria-modal'), overflow: document.body.style.overflow };
});
for (const [who, route] of roles) {
  const p = await page(b, { width: 390, height: 844, session: await login(who) });
  p.setDefaultTimeout(5000);
  try {
  await open(p, route);
  const menu = p.getByRole('button', { name: 'Mở menu' });
  await menu.focus();
  await p.keyboard.press('Shift+Tab');
  const back = await state(p);
  const forward = [];
  await menu.focus();
  for (let i = 0; i < 25; i++) { await p.keyboard.press('Tab'); forward.push(await state(p)); }
  R.ok(`${who}: Shift+Tab from "Mở menu" does not land in the hidden drawer`, !back.inAside && (back.tag === 'BODY' || back.onScreen), JSON.stringify(back));
  R.ok(`${who}: 25×Tab never focuses an off-screen/hidden drawer item`, forward.every((s) => !s.inAside && (s.tag === 'BODY' || s.onScreen)), forward.filter((s) => s.inAside || !s.onScreen).slice(0, 2).map((s) => s.label).join(' | '));
  await menu.click();
  await p.waitForTimeout(250);
  // The drawer slides in with a CSS transition; a freshly started, busy browser can hold the first frames back for a few seconds.
  // The trap check below is about where focus may go, so wait until the slide has actually finished (never longer than 6 s).
  await p.waitForFunction(() => (document.getElementById('workspace-drawer')?.getBoundingClientRect().x ?? -1) >= 0, null, { timeout: 6000 }).catch(() => {});
  const opened = await state(p);
  R.ok(`${who}: open → aria-expanded=true, role=dialog, aria-modal, focus inside, scroll locked`, opened.expanded === 'true' && opened.role === 'dialog' && opened.modal === 'true' && opened.inAside && opened.overflow === 'hidden', JSON.stringify(opened));
  const trapped = [];
  for (let i = 0; i < 40; i++) { await p.keyboard.press('Tab'); trapped.push(await state(p)); }
  for (let i = 0; i < 10; i++) { await p.keyboard.press('Shift+Tab'); trapped.push(await state(p)); }
  R.ok(`${who}: Tab/Shift+Tab stay inside the open drawer`, trapped.every((s) => s.inAside && s.onScreen));
  if (who === 'seller-a') await shot(p, 'a11y/seller-drawer-open', false);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(250);
  const esc = await state(p);
  R.ok(`${who}: Escape closes (aria-expanded=false), focus back on "Mở menu", scroll unlocked`, esc.expanded === 'false' && esc.label === 'Mở menu' && esc.overflow === '' && esc.role !== 'dialog', JSON.stringify(esc));
  await menu.click(); await p.waitForTimeout(200);
  await p.mouse.click(370, 400); await p.waitForTimeout(250);
  const bd = await state(p);
  R.ok(`${who}: backdrop click closes and restores focus`, bd.expanded === 'false' && bd.label === 'Mở menu', JSON.stringify(bd));
  await menu.click(); await p.waitForTimeout(200);
  await p.getByRole('button', { name: 'Đóng menu' }).click(); await p.waitForTimeout(250);
  const cb = await state(p);
  R.ok(`${who}: "Đóng menu" button closes and restores focus`, cb.expanded === 'false' && cb.label === 'Mở menu', JSON.stringify(cb));
  await menu.click(); await p.waitForTimeout(200);
  const hrefs = await p.locator('#workspace-drawer nav a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  const pick = hrefs.findIndex((h, i) => i > 0 && !/^#\/(cart|checkout|seller\/inventory|design-preview)$|^#\/design-preview\//.test(h ?? ''));
  const link = p.locator('#workspace-drawer nav a').nth(pick);
  const href = await link.getAttribute('href');
  await link.click(); await p.waitForTimeout(400);
  const nav = await state(p);
  R.ok(`${who}: menu link navigates and closes the drawer`, nav.expanded === 'false' && nav.role !== 'dialog' && p.url().endsWith(href.replace(/^#/, '#')), `${href} → ${p.url()}`);
  await menu.click(); await p.waitForTimeout(200);
  await p.setViewportSize({ width: 1280, height: 900 }); await p.waitForTimeout(400);
  const desk = await state(p);
  const deskLinkVisible = await p.locator('#workspace-drawer nav a').first().isVisible();
  await p.locator('#workspace-drawer nav a').first().focus();
  const deskFocus = await state(p);
  R.ok(`${who}: resize to desktop while open → static sidebar (no dialog), scroll unlocked, links focusable`, desk.role !== 'dialog' && desk.overflow === '' && deskLinkVisible && deskFocus.inAside && deskFocus.onScreen, JSON.stringify({ role: desk.role, overflow: desk.overflow, deskFocus: deskFocus.label }));
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
  const back2 = await state(p);
  R.ok(`${who}: back to mobile → drawer closed and inert`, back2.expanded === 'false' && back2.role !== 'dialog');
  rows.push({ who, back, opened, esc, bd, cb });
  if (p.errors.length) R.ok(`${who}: no console errors`, false, p.errors.join(' | '));
  } catch (e) { R.ok(`${who}: drawer scenario completed`, false, e.message.split('\n')[0]); }
  await p.context().close();
}
await b.close();
writeEvidence('a11y-drawer.json', { at: new Date().toISOString(), checks: R.checks, rows });
console.log(`\n${R.checks.length - R.failed}/${R.checks.length} drawer a11y checks PASS`);
process.exit(R.failed ? 1 : 0);
