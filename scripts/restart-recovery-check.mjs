import { spawnSync } from 'node:child_process';
import { closeSync, openSync, readFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const [base, name, port, database] = process.argv.slice(2);
if (!base || !name || !port || !database) { console.error('usage: node scripts/restart-recovery-check.mjs <base-url> <instance-name> <port> <database>'); process.exit(2); }
if (name === 'be' || database === 'nexus_private_demo') { console.error('Refusing to restart the demo instance or touch the demo database.'); process.exit(2); }
const here = dirname(fileURLToPath(import.meta.url));
const ps = (script, ...a) => {
  const file = join(tmpdir(), 'nexus-ps-' + randomUUID() + '.txt'), fd = openSync(file, 'w');
  spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', join(here, script), ...a], { stdio: ['ignore', fd, fd] });
  closeSync(fd); const stdout = readFileSync(file, 'utf8'); unlinkSync(file); return { stdout };
};
const results = [];
const check = (label, ok, detail = '') => { results.push({ label, ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? ' — ' + detail : ''}`); };
const api = async (path, { method = 'GET', token, body, key } = {}) => {
  const r = await fetch(base + '/api/v1' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(key ? { 'Idempotency-Key': key } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text(); let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: r.status, json };
};
const ok = async (path, o) => { const r = await api(path, o); if (r.status >= 400) throw new Error(`${path} -> ${r.status} ${JSON.stringify(r.json)}`); return r.json; };
const waitHealth = async () => { for (let i = 0; i < 90; i++) { try { if ((await fetch(base + '/actuator/health')).ok) return true; } catch { } await new Promise((r) => setTimeout(r, 1000)); } return false; };

const password = process.env.NEXUS_DEMO_PASSWORD ?? 'NexusDemo!2026';
const email = `restart-${randomUUID().slice(0, 8)}@restart.invalid`;
await ok('/auth/register', { method: 'POST', body: { email, password, fullName: 'Restart Check', phone: '0900000077' } });
const buyer = (await ok('/auth/login', { method: 'POST', body: { email, password } })).token;
const support = (await ok('/auth/login', { method: 'POST', body: { email: 'support@nexus-demo.invalid', password } })).token;
const address = await ok('/me/addresses', { method: 'POST', token: buyer, body: { label: 'Restart', recipientName: 'Restart Check', recipientPhone: '0900000077', provinceCode: 'HCM', wardCode: 'HCM-001', streetLine: '12 Le Loi', makeDefault: true } });
const products = (await ok('/products')).filter((p) => p.available_quantity >= 2 && Number(p.price_amount) < 1000000).sort((a, b) => Number(a.price_amount) - Number(b.price_amount));
const placeOrder = async (p) => { const body = { items: [{ productId: p.id, quantity: 1 }], addressId: address.id }; const q = await ok('/checkout/quote', { method: 'POST', token: buyer, body }); return ok('/checkout', { method: 'POST', token: buyer, key: randomUUID(), body: { ...body, quoteReference: q.quoteReference } }); };

const topup = await ok('/wallet/topups', { method: 'POST', token: buyer, key: randomUUID(), body: { amount: '1000000' } });
const orderA = await placeOrder(products[0]);
const payA = await ok(`/orders/${orderA.id}/payments`, { method: 'POST', token: buyer, key: randomUUID(), body: { method: 'VNPAY' } });
await ok(`/demo/wallet-topups/${topup.id}/events`, { method: 'POST', token: support, body: { outcome: 'SUCCEEDED' } });
const orderB = await placeOrder(products[1] ?? products[0]);
const walletKey = randomUUID();
const payB = await ok(`/orders/${orderB.id}/payments`, { method: 'POST', token: buyer, key: walletKey, body: { method: 'WALLET' } });
const balanceBefore = (await ok('/wallet', { token: buyer })).balance;
const pending = await ok('/wallet/topups', { method: 'POST', token: buyer, key: randomUUID(), body: { amount: '200000' } });
check('before: top-up credited once, a VNPAY-style payment is PENDING, a wallet payment settled, a second top-up is PENDING', topup.status === 'PENDING' && payA.status === 'PENDING' && payB.status === 'SUCCEEDED' && pending.status === 'PENDING', `balance ${balanceBefore}`);

const stop = ps('stop-be.ps1', '-Name', name);
const start = ps('run-be.ps1', '-Name', name, '-Port', port, '-Database', database, '-Simulator');
check('the instance was stopped and started again by its own pid file', /Stopped backend/.test(stop.stdout) && /Backend starting/.test(start.stdout), (stop.stdout + start.stdout).replace(/\s+/g, ' ').slice(0, 200));
check('the backend is healthy again', await waitHealth());

const login = await api('/auth/login', { method: 'POST', body: { email, password } });
const buyer2 = login.json.token;
check('the old session still works (sessions live in the database)', (await api('/wallet', { token: buyer })).status === 200);
check('balance and ledger are exactly as before the restart', (await ok('/wallet', { token: buyer2 })).balance === balanceBefore && (await ok('/wallet/ledger', { token: buyer2 })).length === 2);
check('the pending top-up and the pending payment kept their state', (await ok(`/wallet/topups/${pending.id}`, { token: buyer2 })).status === 'PENDING' && (await ok(`/orders/${orderA.id}`, { token: buyer2 })).payments[0].status === 'PENDING');
const replay = await api(`/orders/${orderB.id}/payments`, { method: 'POST', token: buyer2, key: walletKey, body: { method: 'WALLET' } });
check('replaying the wallet payment key after the restart returns the same payment and debits nothing more', replay.status === 200 && replay.json.id === payB.id && (await ok('/wallet', { token: buyer2 })).balance === balanceBefore);
const swapped = await api(`/orders/${orderB.id}/payments`, { method: 'POST', token: buyer2, key: walletKey, body: { method: 'VNPAY' } });
check('the same key for another method after the restart is 409 IDEMPOTENCY_CONFLICT', swapped.status === 409 && swapped.json.code === 'IDEMPOTENCY_CONFLICT');
await ok(`/demo/wallet-topups/${pending.id}/events`, { method: 'POST', token: support, body: { outcome: 'SUCCEEDED' } });
const afterCredit = Number(balanceBefore) + 200000;
check('a late success after the restart credits the pending top-up exactly once', Number((await ok('/wallet', { token: buyer2 })).balance) === afterCredit);
await ok(`/demo/wallet-topups/${pending.id}/events`, { method: 'POST', token: support, body: { outcome: 'SUCCEEDED' } });
const unknownLate = await ok(`/demo/wallet-topups/${pending.id}/events`, { method: 'POST', token: support, body: { outcome: 'UNKNOWN' } });
check('repeating the success and sending UNKNOWN afterwards change nothing and answer with the real final status', Number((await ok('/wallet', { token: buyer2 })).balance) === afterCredit && unknownLate.status === 'SUCCEEDED' && unknownLate.effect === 'REPLAY_OR_TERMINAL', JSON.stringify(unknownLate));
await ok(`/demo/payments/${payA.id}/events`, { method: 'POST', token: support, body: { outcome: 'SUCCEEDED' } });
const again = await ok(`/demo/payments/${payA.id}/events`, { method: 'POST', token: support, body: { outcome: 'SUCCEEDED' } });
check('the pending payment is captured once after the restart (order PAID) and a repeat is terminal', (await ok(`/orders/${orderA.id}`, { token: buyer2 })).status === 'PAID' && again.effect === 'REPLAY_OR_TERMINAL');
const ledger = await ok('/wallet/ledger?size=50', { token: buyer2 });
check('the ledger holds exactly: 2 credits (top-ups) and 1 debit (the wallet payment), and balance = Σ ledger', ledger.length === 3 && ledger.filter((l) => l.entry_type === 'CREDIT').length === 2 && ledger.filter((l) => l.entry_type === 'DEBIT').length === 1
  && ledger.reduce((s, l) => s + (l.entry_type === 'CREDIT' ? 1 : -1) * Number(l.amount), 0) === afterCredit);

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} restart-recovery ${failed ? 'FAIL' : 'PASS'}`);
process.exit(failed ? 1 : 0);
