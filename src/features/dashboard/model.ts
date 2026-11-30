import type { Auction, AuctionDetail } from '../auctions/types';
import type { OrderSummary } from '../orders/types';
import type { Reputation } from '../reputation/types';
import type { LedgerEntry, Wallet } from '../wallet/api';
import { big, vnd } from '../../shared/lib/format';

export type PeriodDays = 7 | 30 | 'all';

export interface DailyMetric {
  key: string;
  label: string;
  amount: number;
  count: number;
}

export interface WinRateComparisonPoint {
  label: string;
  participated: number;
  won: number;
}

const VN = 'Asia/Ho_Chi_Minh';

const vnDayKey = (isoOrDate: string | Date): string =>
  new Date(isoOrDate).toLocaleDateString('en-CA', { timeZone: VN });

const vnShortDayLabel = (d: Date): string => {
  const wd = d.getDay();
  return wd === 0 ? 'CN' : `T${wd + 1}`;
};

export function lastNDays(days: number, now = new Date()): { key: string; label: string }[] {
  const out: { key: string; label: string }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86_400_000);
    out.push({ key: vnDayKey(d), label: vnShortDayLabel(d) });
  }
  return out;
}

export function inPeriod(iso: string, periodDays: PeriodDays, now = Date.now()): boolean {
  if (periodDays === 'all') return true;
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return false;
  return ts >= now - periodDays * 86_400_000;
}

export function computeSpendingMetrics(
  wallet: Wallet | undefined,
  ledger: readonly LedgerEntry[],
  orders: readonly OrderSummary[],
  periodDays: PeriodDays,
  now = new Date(),
) {
  const nowMs = now.getTime();
  const awaitingHold = orders
    .filter((o) => o.status === 'AWAITING_PAYMENT')
    .reduce((sum, o) => sum + big(o.total_amount), 0n);
  const withdrawingHold = big(wallet?.withdrawing ?? 0);
  const totalHeld = awaitingHold + withdrawingHold;

  const periodSpent = orders
    .filter((o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED' && inPeriod(o.created_at, periodDays, nowMs))
    .reduce((sum, o) => sum + big(o.total_amount), 0n);

  const ledgerSpent = ledger
    .filter((e) => e.entry_type === 'DEBIT' && e.source === 'ORDER_PAYMENT' && inPeriod(e.created_at, periodDays, nowMs))
    .reduce((sum, e) => sum + big(e.amount), 0n);

  const displayTotal = totalHeld + (periodSpent > 0n ? periodSpent : ledgerSpent);

  // 7-day bar series combining order spend & wallet debit payments per day
  const days = lastNDays(7, now);
  const dailyMap = new Map<string, bigint>(days.map((d) => [d.key, 0n]));

  for (const o of orders) {
    if (o.status === 'CANCELLED' || o.status === 'REFUNDED') continue;
    const key = vnDayKey(o.created_at);
    if (dailyMap.has(key)) {
      dailyMap.set(key, (dailyMap.get(key) ?? 0n) + big(o.total_amount));
    }
  }
  // If orders array has no spend on a day where a wallet debit happened (e.g. partial/topup hold), include debit if day is still 0
  for (const e of ledger) {
    if (e.entry_type !== 'DEBIT') continue;
    const key = vnDayKey(e.created_at);
    if (dailyMap.has(key) && (dailyMap.get(key) ?? 0n) === 0n) {
      dailyMap.set(key, big(e.amount));
    }
  }

  const bars: DailyMetric[] = days.map((d) => {
    const val = dailyMap.get(d.key) ?? 0n;
    return { key: d.key, label: d.label, amount: Number(val), count: val > 0n ? 1 : 0 };
  });

  return {
    availableBalance: big(wallet?.balance ?? 0),
    awaitingHold,
    totalHeld,
    periodSpent: periodSpent > 0n ? periodSpent : ledgerSpent,
    displayTotal,
    bars,
  };
}

export function computeAuctionMetrics(
  orders: readonly OrderSummary[],
  auctionDetails: readonly AuctionDetail[],
  periodDays: PeriodDays,
  now = new Date(),
) {
  const nowMs = now.getTime();
  const wonAuctionOrders = orders.filter(
    (o) => o.source === 'AUCTION' && o.status !== 'CANCELLED' && o.status !== 'REFUNDED' && inPeriod(o.created_at, periodDays, nowMs),
  );
  const wonIds = new Set(wonAuctionOrders.map((o) => o.auction_id ?? o.id));

  const participatedIds = new Set<string>(wonIds);
  const myBidTimestamps: string[] = [];

  for (const detail of auctionDetails) {
    const myBids = detail.bids.filter((b) => b.mine);
    if (myBids.length > 0) {
      const anyInPeriod = myBids.some((b) => inPeriod(b.accepted_at, periodDays, nowMs));
      if (anyInPeriod || periodDays === 'all') {
        participatedIds.add(detail.id);
      }
      for (const b of myBids) {
        if (inPeriod(b.accepted_at, periodDays, nowMs)) {
          myBidTimestamps.push(b.accepted_at);
        }
      }
    }
  }

  const participatedCount = participatedIds.size;
  const wonCount = wonIds.size;
  const winRatePct = participatedCount > 0 ? Math.min(100, Math.round((wonCount / participatedCount) * 100)) : 0;

  // 7-day chart for win rate comparison (participated vs won) & weekly bid frequency
  const days = lastNDays(7, now);
  const bidCountByDay = new Map<string, number>(days.map((d) => [d.key, 0]));
  const participatedByDay = new Map<string, Set<string>>(days.map((d) => [d.key, new Set()]));
  const wonByDay = new Map<string, Set<string>>(days.map((d) => [d.key, new Set()]));

  for (const detail of auctionDetails) {
    for (const b of detail.bids) {
      if (!b.mine) continue;
      const key = vnDayKey(b.accepted_at);
      if (bidCountByDay.has(key)) {
        bidCountByDay.set(key, (bidCountByDay.get(key) ?? 0) + 1);
        participatedByDay.get(key)?.add(detail.id);
      }
    }
  }
  for (const o of wonAuctionOrders) {
    const key = vnDayKey(o.created_at);
    const id = o.auction_id ?? o.id;
    if (wonByDay.has(key)) {
      wonByDay.get(key)?.add(id);
      participatedByDay.get(key)?.add(id);
    }
  }

  const comparisonSeries: WinRateComparisonPoint[] = days.map((d) => ({
    label: d.label,
    participated: participatedByDay.get(d.key)?.size ?? 0,
    won: wonByDay.get(d.key)?.size ?? 0,
  }));

  const weeklyBidBars: DailyMetric[] = days.map((d) => {
    const count = bidCountByDay.get(d.key) ?? 0;
    return { key: d.key, label: d.label, amount: count, count };
  });

  const peakDay = weeklyBidBars.reduce((best, cur) => (cur.count > best.count ? cur : best), weeklyBidBars[0] ?? { label: '—', count: 0 });

  return {
    participatedCount,
    wonCount,
    winRatePct,
    comparisonSeries,
    totalBids: myBidTimestamps.length,
    weeklyBidBars,
    peakDayLabel: peakDay.count > 0 ? peakDay.label : null,
  };
}

export function computeOrderFlow(orders: readonly OrderSummary[]) {
  const awaitingPayment = orders.filter((o) => o.status === 'AWAITING_PAYMENT').length;
  const preparing = orders.filter((o) => o.status === 'PAID' || o.status === 'PREPARING').length;
  const inDelivery = orders.filter((o) => o.status === 'IN_DELIVERY').length;
  const completed = orders.filter((o) => o.status === 'COMPLETED' || o.status === 'DELIVERED').length;
  const activeOrders = orders.filter((o) => ['AWAITING_PAYMENT', 'PAID', 'PREPARING', 'IN_DELIVERY', 'DELIVERED'].includes(o.status));
  return {
    awaitingPayment,
    preparing,
    inDelivery,
    completed,
    totalActive: awaitingPayment + preparing + inDelivery,
    latestOrder: activeOrders[0] ?? orders[0] ?? null,
  };
}

export function computeReputationMetrics(reputation: Reputation | undefined) {
  const score = reputation?.score ?? 100;
  const maxScore = reputation?.max_score ?? 100;
  const suspended = !!reputation?.suspension?.active;
  const tierLabel = suspended
    ? 'Đang tạm giới hạn'
    : score >= 95
      ? 'Hạng Bạch Kim'
      : score >= 80
        ? 'Hạng Vàng'
        : 'Cần lưu ý';

  const entries = [...(reputation?.entries ?? [])].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const rawPoints = entries.length > 0
    ? [entries[0].score_before, ...entries.map((e) => e.score_after)]
    : [score, score, score, score, score, score];
  // Pad to at least 6 points for a smooth visual wave
  const wavePoints = rawPoints.length >= 6
    ? rawPoints.slice(-8)
    : [...Array<number>(6 - rawPoints.length).fill(rawPoints[0] ?? score), ...rawPoints];

  return { score, maxScore, suspended, tierLabel, wavePoints };
}

export interface WatchlistLotItem {
  auction: Auction;
  detail?: AuctionDetail;
  watched: boolean;
  remind: boolean;
  leadState: 'LEADING' | 'OUTBID' | 'OPEN' | 'SCHEDULED';
}

export function buildWatchlistLots(
  watchedIds: readonly { id: string; remind: boolean }[],
  allAuctions: readonly Auction[],
  detailsMap: ReadonlyMap<string, AuctionDetail>,
): WatchlistLotItem[] {
  const byId = new Map(allAuctions.map((a) => [a.id, a]));
  const items: WatchlistLotItem[] = [];
  const added = new Set<string>();

  const toLeadState = (a: Auction, detail?: AuctionDetail): WatchlistLotItem['leadState'] => {
    if (a.status === 'SCHEDULED') return 'SCHEDULED';
    const bids = detail?.bids ?? [];
    if (bids[0]?.mine) return 'LEADING';
    if (bids.some((b) => b.mine)) return 'OUTBID';
    return 'OPEN';
  };

  for (const w of watchedIds) {
    const a = byId.get(w.id);
    if (!a || (a.status !== 'ACTIVE' && a.status !== 'SCHEDULED')) continue;
    const detail = detailsMap.get(a.id);
    items.push({ auction: a, detail, watched: true, remind: w.remind, leadState: toLeadState(a, detail) });
    added.add(a.id);
  }

  // Fallback/supplement with active auctions the buyer has bid on, then top active/scheduled open lots
  for (const a of allAuctions) {
    if (added.has(a.id)) continue;
    if (a.status !== 'ACTIVE' && a.status !== 'SCHEDULED') continue;
    const detail = detailsMap.get(a.id);
    if (detail?.bids.some((b) => b.mine)) {
      items.push({ auction: a, detail, watched: false, remind: false, leadState: toLeadState(a, detail) });
      added.add(a.id);
    }
  }

  if (items.length === 0) {
    const fallback = allAuctions
      .filter((a) => a.status === 'ACTIVE' || a.status === 'SCHEDULED')
      .sort((a, b) => a.ends_at.localeCompare(b.ends_at))
      .slice(0, 4);
    for (const a of fallback) {
      const detail = detailsMap.get(a.id);
      items.push({ auction: a, detail, watched: false, remind: false, leadState: toLeadState(a, detail) });
    }
  }

  return items.slice(0, 6);
}

export function buildStatementCsv(orders: readonly OrderSummary[], ledger: readonly LedgerEntry[], periodDays: PeriodDays): string {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const rows: string[][] = [['Thời gian', 'Nguồn', 'Mã tham chiếu', 'Loại giao dịch', 'Số tiền', 'Trạng thái']];

  for (const e of ledger) {
    if (!inPeriod(e.created_at, periodDays)) continue;
    rows.push([
      e.created_at,
      'Ví NEXUS',
      e.order_number ?? e.reference ?? e.id,
      `${e.source} (${e.entry_type})`,
      (e.entry_type === 'CREDIT' ? '+' : '-') + vnd(e.amount),
      'Đã ghi nhận',
    ]);
  }
  for (const o of orders) {
    if (!inPeriod(o.created_at, periodDays)) continue;
    rows.push([
      o.created_at,
      o.source === 'AUCTION' ? 'Đơn đấu giá' : 'Đơn mua ngay',
      o.order_number,
      o.first_title ?? 'Hiện vật sưu tầm',
      vnd(o.total_amount),
      o.status,
    ]);
  }
  return '\uFEFF' + rows.map((r) => r.map(escape).join(',')).join('\r\n');
}
