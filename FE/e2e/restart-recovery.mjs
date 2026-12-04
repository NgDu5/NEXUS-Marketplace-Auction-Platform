import { execFileSync, spawn } from 'node:child_process';
import { closeSync, existsSync, openSync, readFileSync, readdirSync, readlinkSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runControl } from './control.mjs';
import { ROOT, RUN_ID, apiCall, login, Report, writeEvidence, uuid, sleep } from './lib.mjs';

const R = new Report('restart-recovery');
const BE_DIR = join(ROOT, 'BE');
const JAR = join(BE_DIR, 'target', 'platform-0.1.0-SNAPSHOT.jar');
const PROCS = join(ROOT, '.local', 'processes.json');
const isWin = process.platform === 'win32';

const ps = (action) => {
  const result = join(ROOT, '.local', `backend-control-${RUN_ID}-${action}.result`);
  rmSync(result, { force: true });
  runControl('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(ROOT, 'tools', 'backend-control.ps1'), '-Action', action, '-ResultFile', result],
    { log: join(ROOT, '.local', `backend-control-${RUN_ID}.log`), timeout: 120000 });
  return existsSync(result) ? readFileSync(result, 'utf8').replace(/^\uFEFF/, '').trim() : `${action}: no result file`;
};
const posix = {
  owned(pid) {
    try {
      const cmd = readFileSync(`/proc/${pid}/cmdline`, 'utf8').replace(/\0/g, ' ');
      return cmd.includes('platform-0.1.0-SNAPSHOT.jar') && readlinkSync(`/proc/${pid}/cwd`) === BE_DIR;
    } catch { return false; }
  },
  find() {
    try { const pid = JSON.parse(readFileSync(PROCS, 'utf8')).backend; if (pid && this.owned(pid)) return pid; } catch { /* no pid file */ }
    const pids = readdirSync('/proc').filter((d) => /^\d+$/.test(d)).map(Number).filter((pid) => this.owned(pid));
    if (pids.length > 1) throw new Error('more than one demo backend process: ' + pids.join(','));
    return pids[0] ?? null;
  },
  stop() {
    const pid = this.find(); if (!pid) throw new Error('demo backend not running');
    process.kill(pid, 'SIGTERM');
    for (let i = 0; i < 30; i++) { if (!this.owned(pid)) return pid; execFileSync('sleep', ['1']); }
    throw new Error('backend did not stop');
  },
  start() {
    const out = openSync(join(ROOT, '.local', 'backend-stdout.log'), 'a');
    const child = spawn('bash', ['-c', `. "${join(ROOT, 'tools', 'env.sh')}" && exec java -jar "${JAR}"`], { cwd: BE_DIR, detached: true, stdio: ['ignore', out, out] });
    child.unref(); closeSync(out);
    let saved = {}; try { saved = JSON.parse(readFileSync(PROCS, 'utf8')); } catch { /* first time */ }
    writeFileSync(PROCS, JSON.stringify({ ...saved, backend: child.pid, root: ROOT }));
    return child.pid;
  },
};
const control = isWin
  ? { stop: () => ps('stop'), start: () => ps('start'), adapter: 'windows: tools/backend-control.ps1' }
  : { stop: () => 'stopped ' + posix.stop(), start: () => 'started ' + posix.start(), adapter: 'posix: /proc cmdline+cwd' };
const reachable = async () => { try { await apiCall('/auctions'); return true; } catch { return false; } };
const waitUp = async () => { for (let i = 0; i < 90; i++) { if (await reachable()) return true; await sleep(1000); } return false; };

if (!existsSync(JAR)) { console.error('Thiếu ' + JAR + ' — build BE trước.'); process.exit(2); }
const seller = await login('seller-a'), buyer = await login('buyer-a');
const cat = (await apiCall('/categories'))[0].id;
const tag = uuid().slice(0, 6).toUpperCase();
async function auction(name, startIn, endIn) {
  const p = await apiCall('/seller/products', { method: 'POST', token: seller.token, body: { categoryId: cat, sku: `RST-${tag}-${name}`, title: `Khởi động lại ${name} ${tag}`, description: 'Dữ liệu giả cho kiểm thử khởi động lại.', condition: 'NEW', price: '500000', image: '/assets/stitch/camera.webp', status: 'ACTIVE' } });
  await apiCall(`/seller/products/${p.id}/adjustments`, { method: 'POST', token: seller.token, key: uuid(), body: { delta: 1, reason: 'Nhập kiểm thử restart' } });
  const now = Date.now();
  const a = await apiCall('/seller/auctions', { method: 'POST', token: seller.token, key: uuid(), body: { productId: p.id, startingPrice: '500000', increment: '50000', startsAt: new Date(now + startIn * 1000).toISOString(), endsAt: new Date(now + endIn * 1000).toISOString() } });
  await apiCall(`/seller/auctions/${a.id}/schedule`, { method: 'POST', token: seller.token });
  return { product: p.id, auction: a.id, endsAt: now + endIn * 1000 };
}
const inv = async (id) => (await apiCall('/seller/inventory', { token: seller.token })).find((x) => x.id === id);
const ev = { at: new Date().toISOString(), platform: process.platform, adapter: control.adapter, run: tag };
let stopped = false;
try {
  const noBids = await auction('A', 3, 25);
  const withBid = await auction('B', 3, 25);
  for (let i = 0; i < 15 && (await apiCall('/auctions/' + withBid.auction)).status !== 'ACTIVE'; i++) await sleep(1000);
  await apiCall(`/auctions/${withBid.auction}/bids`, { method: 'POST', token: buyer.token, key: uuid(), body: { amount: '500000' } });
  R.ok('before stop: both auctions ACTIVE, one unit held each', (await inv(noBids.product)).reserved_quantity === 1 && (await inv(withBid.product)).reserved_quantity === 1);
  ev.stop = control.stop(); stopped = true;
  if (process.env.NEXUS_RESTART_FAULT === 'after-stop') throw new Error('injected fault after stop (NEXUS_RESTART_FAULT) — checks the recovery path');
  R.ok('only the demo backend stopped and API is unreachable', !(await reachable()), ev.stop);
  await sleep(Math.max(0, withBid.endsAt - Date.now()) + 5000);
  R.ok('both deadlines passed while backend was down', Date.now() > withBid.endsAt && Date.now() > noBids.endsAt);
  ev.start = control.start(); stopped = false;
  R.ok('backend restarted', await waitUp(), ev.start);
  await sleep(6000);
  const me = await apiCall('/me', { token: buyer.token }).catch((e) => e);
  R.ok('existing session still valid after restart', !!me?.id);
  const a = await apiCall('/auctions/' + noBids.auction), b = await apiCall('/auctions/' + withBid.auction, { token: buyer.token });
  const ia = await inv(noBids.product), ib = await inv(withBid.product);
  R.ok('NO_BIDS: settled after restart, unit released, on-hand unchanged', a.status === 'NO_BIDS' && ia.reserved_quantity === 0 && ia.on_hand_quantity === 1, `${a.status} reserved=${ia.reserved_quantity} onHand=${ia.on_hand_quantity}`);
  R.ok('WON: settled after restart, one result order, unit stays held', b.status === 'WON' && !!b.order_id && ib.reserved_quantity === 1, `${b.status} order=${String(b.order_id).slice(0, 8)} reserved=${ib.reserved_quantity}`);
  await sleep(3000);
  const b2 = await apiCall('/auctions/' + withBid.auction, { token: buyer.token });
  const buyerOrders = await apiCall('/orders', { token: buyer.token });
  R.ok('repeated worker ticks: still exactly one WON order', b2.order_id === b.order_id && buyerOrders.filter((o) => o.auction_id === withBid.auction).length === 1);
  R.ok('NO_BIDS auction produced no order', buyerOrders.every((o) => o.auction_id !== noBids.auction));
} catch (e) { R.ok('restart recovery aborted', false, e.message); }
finally {
  if (stopped && !(await reachable())) {
    try { ev.recovery = control.start(); ev.recoveryUp = await waitUp(); } catch (e) { ev.recovery = 'recovery start failed: ' + e.message; ev.recoveryUp = false; }
  }
  ev.finalRuntime = (await reachable()) ? 'backend reachable' : 'backend NOT reachable — start it as described in be/docs/local-setup.md (mvn spring-boot:run) --skip-build';
}
writeEvidence('restart-recovery.json', { ...ev, checks: R.checks });
console.log(`\n${R.checks.length - R.failed}/${R.checks.length} restart checks PASS (${control.adapter})`);
process.exit(R.failed ? 1 : 0);
