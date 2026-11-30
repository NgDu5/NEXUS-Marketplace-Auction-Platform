import { useMemo, useState } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { auctionQuery, auctionsQuery } from '../../auctions/api';
import { auctionKeys } from '../../auctions/keys';
import { watchedAuctionsQuery } from '../../auctions/watch';
import type { AuctionDetail } from '../../auctions/types';
import { useSession } from '../../identity/hooks/useSession';
import { ordersQuery } from '../../orders/api';
import { orderStatusLabel } from '../../orders/model';
import { reputationQuery } from '../../reputation/api';
import { ledgerQuery, walletQuery } from '../../wallet/api';
import { liveAware, useLiveInvalidate } from '../../../shared/live/live';
import { vnd } from '../../../shared/lib/format';
import { go } from '../../../shared/lib/navigation';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';
import { TruncatedText } from '../../../shared/ui/TruncatedText';
import { BentoCard, BentoEyebrow, BentoStatTile } from '../components/BentoCard';
import {
  ReputationWaveChart,
  SevenDayBarChart,
  WeeklyBidBarChart,
  WinRateLineChart,
} from '../components/BentoCharts';
import { WatchlistSpotlight } from '../components/WatchlistSpotlight';
import {
  buildStatementCsv,
  buildWatchlistLots,
  computeAuctionMetrics,
  computeOrderFlow,
  computeReputationMetrics,
  computeSpendingMetrics,
  type PeriodDays,
} from '../model';

const PERIOD_LABELS: Record<PeriodDays, string> = {
  7: '7 ngày qua',
  30: '30 ngày qua',
  all: 'Toàn bộ kỳ',
};

const PERIOD_CYCLE: PeriodDays[] = [7, 30, 'all'];

export function BuyerDashboardPage() {
  const { me, can } = useSession();
  const [period, setPeriod] = useState<PeriodDays>(7);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const canWallet = can('WALLET.VIEW');
  const canRep = can('REPUTATION.VIEW');
  const canBid = can('AUCTION.BID');

  const wallet = useQuery(walletQuery(canWallet));
  const ledger = useQuery({ ...ledgerQuery('', 0), enabled: canWallet });
  const orders = useQuery(ordersQuery('buy', 15000));
  const reputation = useQuery(reputationQuery(canRep));
  const watched = useQuery({ ...watchedAuctionsQuery(0), enabled: canBid });
  const auctions = useQuery(auctionsQuery(liveAware(30000, 5000)));

  useLiveInvalidate(['auctions'], [auctionKeys.list]);

  const allOrders = useMemo(() => orders.data ?? [], [orders.data]);
  const allLedger = useMemo(() => ledger.data ?? [], [ledger.data]);
  const allAuctions = useMemo(() => auctions.data ?? [], [auctions.data]);
  const allWatched = useMemo(() => watched.data ?? [], [watched.data]);

  // Fetch authoritative details for watched lots + recent auctions with bids to get exact `mine` bid telemetry.
  const detailIds = useMemo(() => {
    const ids = new Set<string>();
    for (const w of allWatched) ids.add(w.id);
    const withBids = allAuctions
      .filter((a) => BigInt(a.bid_count) > 0n)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 12);
    for (const a of withBids) ids.add(a.id);
    // Also ensure open auctions for watchlist fallback have details
    for (const a of allAuctions.filter((x) => x.status === 'ACTIVE').slice(0, 4)) ids.add(a.id);
    return [...ids];
  }, [allWatched, allAuctions]);

  const detailQueries = useQueries({
    queries: detailIds.map((id) => ({
      ...auctionQuery(id),
      staleTime: 10_000,
    })),
  });

  const { auctionDetails, detailsMap } = useMemo(() => {
    const list: AuctionDetail[] = [];
    const map = new Map<string, AuctionDetail>();
    for (const q of detailQueries) {
      if (q.data) {
        list.push(q.data);
        map.set(q.data.id, q.data);
      }
    }
    return { auctionDetails: list, detailsMap: map };
  }, [detailQueries]);

  const spending = useMemo(
    () => computeSpendingMetrics(wallet.data, allLedger, allOrders, period),
    [wallet.data, allLedger, allOrders, period],
  );

  const auctionStats = useMemo(
    () => computeAuctionMetrics(allOrders, auctionDetails, period),
    [allOrders, auctionDetails, period],
  );

  const orderFlow = useMemo(() => computeOrderFlow(allOrders), [allOrders]);
  const repStats = useMemo(() => computeReputationMetrics(reputation.data), [reputation.data]);

  const watchlistItems = useMemo(
    () => buildWatchlistLots(allWatched, allAuctions, detailsMap),
    [allWatched, allAuctions, detailsMap],
  );

  // Instant search across user's orders & open marketplace auctions
  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return { orders: [], auctions: [] };
    const matchedOrders = allOrders
      .filter((o) =>
        `${o.order_number} ${o.first_title ?? ''} ${o.first_sku ?? ''}`.toLowerCase().includes(q),
      )
      .slice(0, 3);
    const matchedAuctions = allAuctions
      .filter((a) =>
        `${a.sku_snapshot} ${a.product_title_snapshot}`.toLowerCase().includes(q),
      )
      .slice(0, 4);
    return { orders: matchedOrders, auctions: matchedAuctions };
  }, [search, allOrders, allAuctions]);

  const cyclePeriod = () => {
    setPeriod((cur) => PERIOD_CYCLE[(PERIOD_CYCLE.indexOf(cur) + 1) % PERIOD_CYCLE.length]);
  };

  const handleExportCsv = () => {
    const csv = buildStatementCsv(allOrders, allLedger, period);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-statement-${period === 'all' ? 'all' : `${period}d`}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = search.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    if (/^nx-/i.test(trimmed) || searchResults.orders.length > 0) {
      go('orders?q=' + encodeURIComponent(trimmed));
      return;
    }
    go('catalog?q=' + encodeURIComponent(trimmed));
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* ---- Header Area ---- */}
      <header className="flex flex-col gap-5 border-b border-[#D4B483]/12 pb-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#D4B483]">
            Không gian nhà sưu tầm • Living Vault
          </p>
          <h1 className="mt-1.5 font-serif text-[30px] leading-tight tracking-[-0.015em] text-[#F4F5F1] sm:text-[38px]">
            SỔ BỘ TỔNG QUAN
          </h1>
          <p className="mt-1 text-[13.5px] text-white/65">
            Chào mừng trở lại, <span className="font-medium text-[#DBC39C]">{me?.full_name || 'Nhà sưu tầm'}</span>
          </p>
        </div>

        {/* Single-row Search + Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5 xl:flex-nowrap">
          {/* Quick Search */}
          <div className="relative w-full sm:w-64 xl:w-72">
            <form role="search" onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Icon name="search" className="pointer-events-none absolute left-3.5 text-[18px] text-[#D4B483]/80" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)}
                placeholder="Tìm mã phiên, đơn hàng, sản phẩm…"
                aria-label="Tìm kiếm nhanh toàn sàn"
                className="h-10 w-full rounded-full border border-[#D4B483]/22 bg-[#141A17]/90 pl-10 pr-8 text-[12.5px] text-[#F4F5F1] placeholder:text-white/40 focus:border-[#D4B483] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Xóa từ khóa tìm kiếm"
                  className="absolute right-2.5 text-white/45 hover:text-white"
                >
                  <Icon name="close" className="text-[16px]" />
                </button>
              )}
            </form>

            {searchOpen && search.trim() && (
              <div className="absolute left-0 right-0 top-12 z-30 rounded-2xl border border-[#D4B483]/25 bg-[#141A17]/98 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.7)] backdrop-blur-xl">
                {searchResults.orders.length === 0 && searchResults.auctions.length === 0 ? (
                  <button
                    type="button"
                    onMouseDown={() => go('catalog?q=' + encodeURIComponent(search.trim()))}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-[12px] text-white/75 hover:bg-white/5"
                  >
                    <Icon name="travel_explore" className="text-[16px] text-[#D4B483]" />
                    Tìm “{search.trim()}” trong bộ sưu tập
                  </button>
                ) : (
                  <div className="flex flex-col gap-1">
                    {searchResults.orders.map((o) => (
                      <Link
                        key={o.id}
                        to={'orders/' + o.id}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px] text-white/85 hover:bg-white/5"
                      >
                        <span className="truncate font-medium">#{o.order_number} · {o.first_title}</span>
                        <span className="shrink-0 text-[10.5px] text-[#D4B483]">{orderStatusLabel(o.status)}</span>
                      </Link>
                    ))}
                    {searchResults.auctions.map((a) => (
                      <Link
                        key={a.id}
                        to={'auctions/' + a.id}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px] text-white/85 hover:bg-white/5"
                      >
                        <span className="truncate">{a.sku_snapshot} · {a.product_title_snapshot}</span>
                        <span className="shrink-0 text-[10.5px] text-[#7DA88F]">Đấu giá</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={cyclePeriod}
            aria-label={`Lọc kỳ giao dịch: ${PERIOD_LABELS[period]}`}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4B483]/25 bg-[#141A17]/85 px-4 text-[12px] font-medium text-white/85 transition-colors hover:border-[#D4B483]/60 hover:text-[#D4B483]"
          >
            <Icon name="calendar_today" className="text-[15px] text-[#D4B483]" />
            <span>{PERIOD_LABELS[period]}</span>
          </button>

          {canWallet && (
            <Link
              to="wallet"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-b from-[#DFC092] to-[#B99665] px-4 text-[12px] font-semibold text-[#0B0F0D] shadow-[0_8px_22px_rgba(212,180,131,0.28)] transition-transform hover:-translate-y-0.5"
            >
              <Icon name="add" className="text-[17px]" />
              <span>Nạp ký quỹ</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4B483]/25 bg-[#141A17]/85 px-4 text-[12px] font-medium text-white/85 transition-colors hover:border-[#D4B483]/60 hover:text-[#D4B483]"
          >
            <Icon name="north_east" className="text-[15px] text-[#D4B483]" />
            <span>Xuất sao kê</span>
          </button>
        </div>
      </header>

      {/* ---- Bento Grid ---- */}
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
        {/* Left 8 Columns: Top 3 KPI Bento + Bottom 2 Wide Bento */}
        <div className="flex flex-col gap-5 xl:col-span-8">
          {/* Top Row: 3 Bento Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* 1. Ký quỹ & Chi tiêu */}
            <BentoCard ariaLabel="Ký quỹ và chi tiêu" testId="bento-spending" to={canWallet ? 'wallet' : 'orders'} className="p-5">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Ký quỹ & Chi tiêu" />
                  <TruncatedText
                    as="p"
                    text={vnd(spending.displayTotal)}
                    className="mt-1.5 font-serif text-[26px] tabular-nums text-[#F4F5F1]"
                  />
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483] transition-all duration-300 group-hover:scale-105 group-hover:border-[#D4B483]/55 group-hover:bg-[#D4B483]/18">
                  <Icon name="account_balance_wallet" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`Khả dụng: ${vnd(spending.availableBalance)}${spending.awaitingHold > 0n ? ` • Tạm giữ: ${vnd(spending.awaitingHold)}` : ''}`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                Khả dụng: <span className="tabular-nums text-white/85">{vnd(spending.availableBalance)}</span>
                {spending.awaitingHold > 0n && (
                  <> • Tạm giữ: <span className="tabular-nums text-[#D4B483]">{vnd(spending.awaitingHold)}</span></>
                )}
              </TruncatedText>
              <div className="mt-auto pt-4">
                <SevenDayBarChart data={spending.bars} />
              </div>
            </BentoCard>

            {/* 2. Tỷ lệ thắng phiên */}
            <BentoCard ariaLabel="Tỷ lệ thắng phiên" testId="bento-winrate" to="auction-wins" className="p-5">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Tỷ lệ thắng phiên" />
                  <TruncatedText
                    as="p"
                    text={`${auctionStats.winRatePct}%`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  />
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7DA88F]/30 bg-[#7DA88F]/10 text-[#7DA88F] transition-all duration-300 group-hover:scale-105 group-hover:border-[#7DA88F]/60 group-hover:bg-[#7DA88F]/18">
                  <Icon name="emoji_events" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`Chốt thắng ${auctionStats.wonCount} / ${auctionStats.participatedCount} phiên tham gia`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                Chốt thắng <strong className="tabular-nums text-white/90">{auctionStats.wonCount}</strong> /{' '}
                <strong className="tabular-nums text-white/90">{auctionStats.participatedCount}</strong> phiên tham gia
              </TruncatedText>
              <div className="mt-auto pt-4">
                <WinRateLineChart data={auctionStats.comparisonSeries} />
              </div>
            </BentoCard>

            {/* 3. Tần suất đặt giá */}
            <BentoCard ariaLabel="Tần suất đặt giá" testId="bento-bids" to="auctions" className="p-5">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Tần suất đặt giá" />
                  <TruncatedText
                    as="p"
                    text={`${auctionStats.totalBids} lượt`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {auctionStats.totalBids} <span className="text-[16px] text-white/60">lượt</span>
                  </TruncatedText>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483] transition-all duration-300 group-hover:scale-105 group-hover:border-[#D4B483]/55 group-hover:bg-[#D4B483]/18">
                  <Icon name="gavel" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={
                  auctionStats.peakDayLabel
                    ? `Cao điểm hoạt động: ${auctionStats.peakDayLabel}`
                    : 'Chưa có lượt đặt giá trong kỳ'
                }
                className="mt-1.5 text-[11px] text-white/55"
              />
              <div className="mt-auto pt-4">
                <WeeklyBidBarChart data={auctionStats.weeklyBidBars} />
              </div>
            </BentoCard>
          </div>

          {/* Bottom Row: 2 Wide Bento Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* 5. Uy tín & Hạn mức */}
            <BentoCard ariaLabel="Uy tín và hạn mức" testId="bento-reputation" to={canRep ? 'reputation' : 'profile'} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Uy tín & Hạn mức" showArrow={false} />
                  <div className="mt-2 flex min-w-0 flex-wrap items-baseline gap-2.5">
                    <span className="shrink-0 font-serif text-[34px] leading-none tabular-nums text-[#F4F5F1]">
                      {repStats.score}
                      <span className="text-[18px] text-white/45">/{repStats.maxScore}</span>
                    </span>
                    <span
                      className={`inline-flex max-w-full min-w-0 items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
                        repStats.suspended
                          ? 'border-red-400/40 bg-red-500/15 text-red-200'
                          : 'border-[#D4B483]/35 bg-[#D4B483]/12 text-[#DBC39C]'
                      }`}
                    >
                      <TruncatedText text={repStats.tierLabel} />
                    </span>
                  </div>
                </div>
                <Link
                  to="reputation"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
                >
                  Chi tiết
                  <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
              <TruncatedText
                as="p"
                text={
                  repStats.suspended
                    ? 'Tài khoản đang tạm khóa đặt giá mới — vẫn thanh toán được đơn cũ.'
                    : 'Đủ điều kiện tham gia đấu giá. Giá đặt tối đa theo hạn mức của từng phiên.'
                }
                className="mt-2 text-[11.5px] text-white/55"
              />
              <div className="mt-auto pt-3">
                <ReputationWaveChart points={repStats.wavePoints} />
              </div>
            </BentoCard>

            {/* 6. Dòng chảy giao dịch */}
            <BentoCard ariaLabel="Dòng chảy giao dịch" testId="bento-order-flow" to="orders" className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Dòng chảy giao dịch" showArrow={false} />
                  <TruncatedText
                    as="p"
                    text={`${orderFlow.totalActive} đơn đang xử lý`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {orderFlow.totalActive} <span className="text-[15px] text-white/55">đơn đang xử lý</span>
                  </TruncatedText>
                </div>
                <Link
                  to="orders"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
                >
                  Tất cả đơn
                  <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <BentoStatTile to="orders?status=AWAITING_PAYMENT" label="Chờ thanh toán" value={orderFlow.awaitingPayment} tone="gold" />
                <BentoStatTile to="orders?status=PROCESSING" label="Đang chuẩn bị" value={orderFlow.preparing} tone="neutral" />
                <BentoStatTile to="orders?status=IN_DELIVERY" label="Đang giao" value={orderFlow.inDelivery} tone="emerald" />
              </div>

              <div className="mt-auto min-w-0 pt-4">
                {orderFlow.latestOrder ? (
                  <Link
                    to={'orders/' + orderFlow.latestOrder.id}
                    onClick={(e) => e.stopPropagation()}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[11.5px] transition-colors hover:border-[#D4B483]/35 hover:bg-white/[0.06]"
                  >
                    <TruncatedText
                      as="span"
                      text={`Gần nhất: #${orderFlow.latestOrder.order_number}${orderFlow.latestOrder.first_title ? ` · ${orderFlow.latestOrder.first_title}` : ''}`}
                      className="min-w-0 flex-1 text-white/80"
                    >
                      Gần nhất: <strong className="text-[#F4F5F1]">#{orderFlow.latestOrder.order_number}</strong>
                      {orderFlow.latestOrder.first_title ? ` · ${orderFlow.latestOrder.first_title}` : ''}
                    </TruncatedText>
                    <span className="shrink-0 font-medium text-[#D4B483]">
                      {orderStatusLabel(orderFlow.latestOrder.status)} →
                    </span>
                  </Link>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/10 px-3.5 py-2.5 text-[11.5px] text-white/45">
                    Chưa có giao dịch phát sinh — khám phá bộ sưu tập để đặt đơn đầu tiên.
                  </div>
                )}
              </div>
            </BentoCard>
          </div>
        </div>

        {/* Right 4 Columns: Live Watchlist Tall Bento */}
        <div className="xl:col-span-4">
          <WatchlistSpotlight items={watchlistItems} />
        </div>
      </div>
    </div>
  );
}
