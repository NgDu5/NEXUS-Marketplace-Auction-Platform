import { apiCall, browser, ensureLiveAuction, login, open, outPath, Report, sleep, uuid, writeEvidence } from './lib.mjs';

const R = new Report('bid-form-viewports');
const WIDTHS = [819, 1024, 1280];
const seller = await login('seller-b');
const buyers = { 'buyer-a': await login('buyer-a'), 'buyer-b': await login('buyer-b') };
const support = await login('support');
const auction = await ensureLiveAuction(seller, 1800);
const roomUrl = (id) => 'auctions/' + id;
const bidsOf = async (id, s = buyers['buyer-a']) => (await apiCall('/auctions/' + id, { token: s.token })).bids;
const b = await browser();

async function context(width, session) {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, locale: 'vi-VN', timezoneId: 'Asia/Ho_Chi_Minh' });
  if (session) await ctx.addInitScript(([t, id]) => { sessionStorage.setItem('nexus.session', t); sessionStorage.setItem('nexus.sessionId', id); }, [session.token, session.sessionId]);
  return ctx;
}

try {
  let turn = 0;
  for (const width of WIDTHS) {
    const who = turn++ % 2 === 0 ? 'buyer-a' : 'buyer-b';
    const ctx = await context(width, buyers[who]);
    const p = await ctx.newPage();
    p.errors = []; p.on('pageerror', (e) => p.errors.push(e.message));
    await open(p, roomUrl(auction.id));
    const input = p.getByTestId('bid-input').first();
    await input.waitFor({ state: 'attached', timeout: 15000 });
    const visible = await input.isVisible();
    R.ok(`@${width}px ${who}: the bid input is visible`, visible);
    if (!visible) await p.screenshot({ path: outPath(`bid-viewports/bid-form-hidden-${width}.png`), fullPage: true });
    const submit = p.getByTestId('bid-form').getByRole('button', { name: /đặt giá/i }).last();
    const box = await submit.boundingBox().catch(() => null);
    R.ok(`@${width}px ${who}: the submit button is on screen (inside the viewport width, no horizontal page scroll)`, !!box && box.x >= 0 && box.x + box.width <= width + 1 && (await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 1, JSON.stringify(box));
    if (visible) {
      await p.getByTestId('min-price').waitFor();
      const before = (await bidsOf(auction.id)).length;
      await submit.scrollIntoViewIfNeeded();
      await submit.click();
      const placed = await (async () => { for (let i = 0; i < 20; i++) { if ((await bidsOf(auction.id)).length > before) return true; await sleep(500); } return false; })();
      R.ok(`@${width}px ${who}: a real bid placed through the form is accepted by the server`, placed);
      const leading = p.getByText(/Bạn đang dẫn đầu phiên/).first();
      await leading.waitFor({ timeout: 15000 }).catch(() => {});
      R.ok(`@${width}px ${who}: the room shows the buyer as leading`, await leading.isVisible());
    }
    R.ok(`@${width}px ${who}: no page errors`, p.errors.length === 0, p.errors.join(' | '));
    await ctx.close();
  }

  for (const [label, session, expect] of [['anonymous', null, /Đăng nhập để đặt giá/], ['seller of the lot', seller, /Đây là phiên của bạn/], ['support', support, /không có quyền đặt giá/]]) {
    const ctx = await context(819, session);
    const p = await ctx.newPage();
    await open(p, roomUrl(auction.id));
    await p.getByText(expect).first().waitFor({ timeout: 15000 }).catch(() => {});
    R.ok(`@819px ${label}: sees the explanation and no bid form`, (await p.getByText(expect).count()) > 0 && (await p.getByTestId('bid-input').count()) === 0);
    await ctx.close();
  }

  const room = await apiCall('/auctions/' + auction.id, { token: buyers['buyer-a'].token });
  const min = BigInt(room.highest_amount ?? room.starting_price) + BigInt(room.bid_increment);
  const attempt = (s, amount, key = uuid()) => apiCall(`/auctions/${auction.id}/bids`, { method: 'POST', token: s.token, key, body: { amount: amount.toString() } }).then((r) => ({ ok: true, r }), (e) => ({ ok: false, status: e.status, code: e.body?.code }));
  const low = await attempt(buyers['buyer-b'], min - 1n);
  R.ok('server: a bid below the minimum is rejected', !low.ok && low.status >= 400 && low.status < 500, JSON.stringify(low));
  const noPerm = await attempt(support, min);
  R.ok('server: a role without AUCTION.BID gets 403', !noPerm.ok && noPerm.status === 403, JSON.stringify(noPerm));
  const own = await attempt(seller, min);
  R.ok('server: the seller of the lot cannot bid on it', !own.ok && own.status >= 400, JSON.stringify(own));
  const before = (await bidsOf(auction.id)).length;
  const [x, y] = await Promise.all([attempt(buyers['buyer-a'], min + 100000n), attempt(buyers['buyer-b'], min + 100000n)]);
  const accepted = [x, y].filter((r) => r.ok).length;
  const after = (await bidsOf(auction.id)).length;
  R.ok('server: two buyers racing for the same amount → exactly one accepted, one bid stored', accepted === 1 && after === before + 1, `${JSON.stringify([x.ok ? 'ok' : x, y.ok ? 'ok' : y])} bids ${before}→${after}`);
  const replayKey = uuid();
  const first = await attempt(buyers['buyer-a'], min + 300000n, replayKey);
  const again = await attempt(buyers['buyer-a'], min + 300000n, replayKey);
  R.ok('server: replaying the same key and amount does not create a second bid', first.ok && again.ok && (await bidsOf(auction.id)).filter((x2) => x2.amount === (min + 300000n).toString()).length === 1);
} catch (e) {
  R.ok('suite completed without an exception', false, String(e?.message ?? e).split('\n').slice(0, 3).join(' '));
} finally {
  writeEvidence('bid-form-viewports.json', { auction: auction.id, at: new Date().toISOString(), checks: R.checks });
  await b.close();
  console.log(`\n${R.checks.length - R.failed}/${R.checks.length} bid-form-viewports ${R.failed ? 'FAIL' : 'PASS'}`);
  process.exit(R.failed ? 1 : 0);
}
