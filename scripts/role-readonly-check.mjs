const base = process.argv[2];
const password = process.argv[3] ?? process.env.NEXUS_DEMO_PASSWORD ?? 'NexusDemo!2026';
if (!base) { console.error('usage: node scripts/role-readonly-check.mjs <base-url> [demo-password]'); process.exit(2); }
const call = async (token, path, method = 'GET', body) => { const r = await fetch(base + '/api/v1' + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body ? JSON.stringify(body) : undefined }); const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; } return { status: r.status, json: j }; };
const want = { 'buyer-a': 'BUYER', 'buyer-b': 'BUYER', 'seller-a': 'SELLER', 'seller-b': 'SELLER', support: 'SUPPORT', admin: 'ADMIN' };
let ok = 0, total = 0; const check = (label, pass) => { total++; if (pass) ok++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${label}`); };
for (const [who, role] of Object.entries(want)) {
  const login = (await call(null, '/auth/login', 'POST', { email: who + '@nexus-demo.invalid', password })).json;
  const me = (await call(login.token, '/me')).json;
  check(`${who} reports exactly one role: ${role}`, me.role === role && !('roles' in me));
  const w = await call(login.token, '/wallet');
  check(`${who} wallet -> ${role === 'BUYER' ? '200' : '403/404'}`, role === 'BUYER' ? w.status === 200 : [403, 404].includes(w.status));
}
check('anonymous /wallet is refused (401)', (await call(null, '/wallet')).status === 401);
console.log(`\n${ok}/${total} role-readonly ${ok === total ? 'PASS' : 'FAIL'}`); process.exit(ok === total ? 0 : 1);
