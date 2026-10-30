import http from 'node:http';

const listen = Number(process.argv[2] ?? 38990);
const backend = new URL(process.argv[3] ?? 'http://127.0.0.1:38080');
const ALLOWED_PATH = '/api/v1/integrations/payment/VNPAY/ipn';
const MAX_QUERY = 4096;
const hits = [];
let served = 0, refused = 0;

const mask = (ref) => (ref ? '…' + String(ref).slice(-6) : '-');
const server = http.createServer((req, res) => {
  const started = Date.now();
  const url = new URL(req.url ?? '/', 'http://x');
  const log = (status, note) => console.log(`${new Date().toISOString()} ${req.method} ${url.pathname === ALLOWED_PATH ? 'IPN' : '(other)'} -> ${status} ${note} ref=${mask(url.searchParams.get('vnp_TxnRef'))} ${Date.now() - started}ms`);
  if (req.method !== 'GET' || url.pathname !== ALLOWED_PATH) { refused++; res.writeHead(404, { 'Content-Type': 'text/plain' }).end('not found'); return void log(404, 'refused'); }
  if ((req.url ?? '').length > MAX_QUERY) { refused++; res.writeHead(414).end(); return void log(414, 'too long'); }
  const now = Date.now();
  while (hits.length && now - hits[0] > 60000) hits.shift();
  if (hits.length >= 120) { refused++; res.writeHead(429).end(); return void log(429, 'rate limit'); }
  hits.push(now);
  const out = http.request({ host: backend.hostname, port: backend.port, path: url.pathname + url.search, method: 'GET', headers: { Accept: 'application/json' }, timeout: 20000 }, (back) => {
    res.writeHead(back.statusCode ?? 502, { 'Content-Type': back.headers['content-type'] ?? 'application/json' });
    back.pipe(res); served++; log(back.statusCode, 'forwarded');
  });
  out.on('timeout', () => out.destroy(new Error('backend timeout')));
  out.on('error', () => { if (!res.headersSent) res.writeHead(502).end('bad gateway'); log(502, 'backend unreachable'); });
  out.end();
});
server.listen(listen, '127.0.0.1', () => console.log(`IPN-only proxy on http://127.0.0.1:${listen} -> ${backend.origin}${ALLOWED_PATH} (everything else 404)`));
process.on('SIGTERM', () => { console.log(`served ${served}, refused ${refused}`); server.close(() => process.exit(0)); });
