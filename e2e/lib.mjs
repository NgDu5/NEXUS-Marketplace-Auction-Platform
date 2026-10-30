import { chromium } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { rootFromModuleUrl, outDir } from './paths.mjs';

export const ROOT = rootFromModuleUrl(import.meta.url);
const runtime = (() => { try { return JSON.parse(readFileSync(join(ROOT, '.local', 'runtime.json'), 'utf8')); } catch { return {}; } })();
export const FE = (process.env.NEXUS_FE_URL ?? `http://127.0.0.1:${runtime.frontendPort ?? 15173}`).replace(/\/+$/, '');
export const PASSWORD = process.env.NEXUS_DEMO_PASSWORD ?? 'NexusDemo!2026';
export const OUT_DIR = outDir(ROOT, process.env.NEXUS_E2E_OUT);
export const EVIDENCE_DIR = resolve(process.env.NEXUS_E2E_EVIDENCE ?? join(dirname(OUT_DIR), 'evidence'));
mkdirSync(OUT_DIR, { recursive: true }); mkdirSync(join(EVIDENCE_DIR, 'logs'), { recursive: true });
export function outPath(name) { const p = join(OUT_DIR, ...name.split('/')); mkdirSync(dirname(p), { recursive: true }); return p; }
export const RUN_ID = process.env.NEXUS_RUN_ID ?? new Date().toISOString().replace(/[-:]/g, '').replace(/\..*/, 'Z');
export const RUN_DIR = join(EVIDENCE_DIR, 'runs', RUN_ID);
export function writeEvidence(name, data) {
  const body = JSON.stringify({ run_id: RUN_ID, ...data }, null, 2);
  const p = join(EVIDENCE_DIR, name); writeFileSync(p, body);
  const h = join(RUN_DIR, name); mkdirSync(dirname(h), { recursive: true }); writeFileSync(h, body);
  return p;
}

export async function apiCall(path, { method = 'GET', body, token, key } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  if (key) headers['Idempotency-Key'] = key;
  const r = await fetch(FE + '/api/v1' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  let json; try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  if (!r.ok) { const e = new Error(`${method} ${path} → ${r.status} ${json?.code ?? ''} ${json?.detail ?? ''}`); e.status = r.status; e.body = json; throw e; }
  return json;
}
export const login = async (who) => (await apiCall('/auth/login', { method: 'POST', body: { email: `${who}@nexus-demo.invalid`, password: PASSWORD } }));

export async function browser() {
  const channel = process.env.NEXUS_BROWSER_CHANNEL; const executablePath = process.env.NEXUS_CHROME;
  try { return await chromium.launch({ ...(channel ? { channel } : {}), ...(executablePath ? { executablePath } : {}) }); }
  catch (e) {
    throw new Error(`Không mở được trình duyệt cho E2E (${e.message.split('\n')[0]}).\n` +
      'Cách 1: cd FE && npx playwright install chromium\nCách 2: đặt NEXUS_BROWSER_CHANNEL=chrome (hoặc msedge) để dùng trình duyệt đã cài\nCách 3: đặt NEXUS_CHROME=<đường dẫn chrome.exe>');
  }
}
export const fileExists = existsSync;

export async function page(b, { width = 1440, height = 1000, session } = {}) {
  const ctx = await b.newContext({ viewport: { width, height }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  if (session) await ctx.addInitScript(([t, id]) => { if (!sessionStorage.getItem('nexus.session')) { sessionStorage.setItem('nexus.session', t); sessionStorage.setItem('nexus.sessionId', id); } }, [session.token, session.sessionId]);
  const p = await ctx.newPage();
  p.errors = []; p.apiFailures = [];
  p.on('pageerror', (e) => p.errors.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) p.errors.push('console: ' + m.text()); });
  p.on('response', (r) => { if (r.url().includes('/api/v1/') && r.status() >= 400) p.apiFailures.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`); });
  return p;
}
export async function open(p, route) {
  await p.goto(FE + '/#/' + route, { waitUntil: 'domcontentloaded' });
  await p.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(500);
  await p.evaluate(() => document.fonts.ready);
}
export const shot = (p, name, full = true) => p.screenshot({ path: outPath(name + '.png'), fullPage: full });

export const overflowX = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

export class Report {
  constructor(name) { this.name = name; this.checks = []; }
  ok(label, cond, detail = '') { this.checks.push({ label, status: cond ? 'PASS' : 'FAIL', detail }); console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${detail ? '  — ' + detail : ''}`); return cond; }
  skip(label, detail = '') { this.checks.push({ label, status: 'NOT RUN', detail }); console.log(`NOT RUN  ${label}${detail ? '  — ' + detail : ''}`); }
  get failed() { return this.checks.filter((c) => c.status === 'FAIL').length; }
}
export const uuid = () => crypto.randomUUID();
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function ensureAddress(session) {
  const list = await apiCall('/me/addresses', { token: session.token });
  const found = list.find((a) => a.is_default && a.is_active);
  if (found) return found.id;
  const a = await apiCall('/me/addresses', { method: 'POST', token: session.token, body: { label: 'Nhà E2E', recipientName: 'Người nhận E2E', recipientPhone: '0900000099', provinceCode: 'HCM', wardCode: 'HCM-001', streetLine: '12 Lê Lợi', makeDefault: true } });
  return a.id;
}
export async function createApprovedProduct(seller, body) {
  const rest = { ...body }; delete rest.sku;
  const p = await apiCall('/seller/products', { method: 'POST', token: seller.token, key: uuid(), body: { saleMode: 'FIXED_PRICE', ...rest } });
  await apiCall('/seller/products/' + p.id + '/submit', { method: 'POST', token: seller.token });
  const admin = await login('admin');
  return apiCall('/operations/moderation/products/' + p.id + '/approve', { method: 'POST', token: admin.token });
}

export async function ensureLiveAuction(seller, seconds = 120) {
  const live = (await apiCall('/auctions')).filter((a) => a.status === 'ACTIVE').sort((x, y) => Date.parse(y.ends_at) - Date.parse(x.ends_at))[0];
  if (live && Date.parse(live.ends_at) - Date.now() > Math.min(seconds, 120) * 1000) return live;
  const tag = uuid().slice(0, 6).toUpperCase();
  const admin = await login('admin');
  const cat = (await apiCall('/categories'))[0].id;
  const event = await apiCall('/operations/auction-events/demo', { method: 'POST', token: admin.token, body: { durationMinutes: 10, startsInSeconds: 5 } });
  const p = await createApprovedProduct(seller, { categoryId: cat, title: `Phiên trực tiếp E2E ${tag}`, description: 'Dữ liệu giả cho kiểm thử giao diện phiên đang diễn ra.', condition: 'USED', price: '15000000', image: '/assets/stitch/camera.webp', status: 'ACTIVE', saleMode: 'AUCTION', initialQuantity: 1 });
  const a = await apiCall('/seller/auctions', { method: 'POST', token: seller.token, key: uuid(), body: { productId: p.id, eventId: event.id, startingPrice: '18000000', increment: '100000' } });
  await apiCall(`/seller/auctions/${a.id}/schedule`, { method: 'POST', token: seller.token });
  for (let i = 0; i < 40; i++) { const x = await apiCall('/auctions/' + a.id); if (x.status === 'ACTIVE') return x; await sleep(1000); }
  throw new Error('live auction did not become ACTIVE');
}
