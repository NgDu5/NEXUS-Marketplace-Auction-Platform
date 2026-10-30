import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const base = arg('base', 'http://127.0.0.1:38080'), ref = arg('ref'), amount = Number(arg('amount')), txno = arg('txno'), paydate = arg('paydate'), bank = arg('bank', 'NCB');
if (!ref || !amount || !txno || !paydate) { console.error('missing --ref --amount --txno --paydate'); process.exit(2); }
const env = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', '.local', 'vnpay.env.ps1'), 'utf8');
const pick = (k) => (env.match(new RegExp(`\\$env:${k}\\s*=\\s*'([^']*)'`)) || [])[1];
const tmn = pick('VNPAY_TMN_CODE'), secret = pick('VNPAY_HASH_SECRET');
if (!tmn || !secret) { console.error('no sandbox credentials in BE/.local/vnpay.env.ps1'); process.exit(2); }
const enc = (v) => encodeURIComponent(v).replace(/%20/g, '+').replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
const sign = (p) => createHmac('sha512', secret).update(Object.keys(p).sort().map((k) => `${k}=${enc(p[k])}`).join('&')).digest('hex');
const mask = (r) => r.slice(0, 5) + '..' + r.slice(-6);
const params = (o = {}) => ({ vnp_Amount: String(amount * 100), vnp_BankCode: bank, vnp_BankTranNo: 'VNP' + txno, vnp_CardType: 'ATM', vnp_OrderInfo: 'replay probe', vnp_PayDate: paydate, vnp_ResponseCode: '00', vnp_TmnCode: tmn, vnp_TransactionNo: txno, vnp_TransactionStatus: '00', vnp_TxnRef: ref, ...o });
async function send(label, p, { badSig = false } = {}) {
    const hash = badSig ? 'f'.repeat(128) : sign(p);
    const q = Object.keys(p).sort().map((k) => `${k}=${enc(p[k])}`).join('&') + `&vnp_SecureHash=${hash}`;
    const r = await fetch(`${base}/api/v1/integrations/payment/VNPAY/ipn?${q}`);
    console.log(`${label.padEnd(44)} -> HTTP ${r.status} ${(await r.text()).trim()}`);
}
console.log(`IPN probe against ${base} for reference ${mask(ref)} amount ${amount} VND (locally signed: contract/security evidence, not a VNPAY call)`);
await send('1. same valid IPN again (duplicate)', params());
await send('2. same valid IPN, third time', params());
await send('3. wrong signature', params(), { badSig: true });
await send('4. wrong amount (amount+1 VND), valid signature', params({ vnp_Amount: String((amount + 1) * 100) }));
await send('5. unknown reference, valid signature', params({ vnp_TxnRef: 'NXPunknown0000000000000000000000' }));
await send('6. other transaction no. for same reference', params({ vnp_TransactionNo: String(Number(txno) + 1) }));
await send('7. failure code after success (late/contradicting)', params({ vnp_ResponseCode: '24', vnp_TransactionStatus: '02' }));
