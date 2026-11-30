import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sellerCasesQuery } from '../../aftersales/api';
import { sellerAuctionsQuery } from '../../auctions/api';
import { auctionKeys } from '../../auctions/keys';
import { sellerProductsQuery } from '../../catalog/api';
import { downloadSalesReport, fundsQuery, salesReportQuery } from '../../funds/api';
import { useSession } from '../../identity/hooks/useSession';
import { stockQuery } from '../../inventory/api';
import { ordersQuery } from '../../orders/api';
import { orderStatusLabel } from '../../orders/model';
import { programQuery } from '../../program/api';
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
import { PrioritySpotlight } from '../components/PrioritySpotlight';
import type { PeriodDays } from '../model';
import { computeSellerDashboard } from '../staffModels';

const PERIOD_LABELS: Record<PeriodDays, string> = {
  7: '7 ngày qua',
  30: '30 ngày qua',
  all: 'Toàn bộ kỳ',
};
const PERIOD_CYCLE: PeriodDays[] = [7, 30, 'all'];

const isoDayRange = (period: PeriodDays): { from: string; to: string } => {
  if (period === 'all') return { from: '', to: '' };
  const toDate = new Date();
  const fromDate = new Date(toDate.getTime() - period * 86_400_000);
  return {
    from: fromDate.toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }),
    to: toDate.toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }),
  };
};

export function SellerDashboardPage() {
  const { me, can } = useSession();
  const [period, setPeriod] = useState<PeriodDays>(7);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const range = useMemo(() => isoDayRange(period), [period]);
  const funds = useQuery(fundsQuery(can('PAYABLE.VIEW')));
  const sales = useQuery({ ...salesReportQuery(range.from, range.to, 0), enabled: can('PAYABLE.VIEW') });
  const orders = useQuery({ ...ordersQuery('sell', 15000), enabled: can('ORDER.LIST') });
  const auctions = useQuery(sellerAuctionsQuery({ refetchInterval: liveAware(30000, 3000), enabled: can('AUCTION.CREATE') }));
  const cases = useQuery({ ...sellerCasesQuery(), enabled: can('CASE.RESPOND') });
  const program = useQuery(programQuery(can('SELLER.PROGRAM.VIEW')));
  const stock = useQuery({ ...stockQuery(), enabled: can('INVENTORY.ADJUST') });
  const products = useQuery(sellerProductsQuery(can('PRODUCT.CREATE')));

  useLiveInvalidate(['auctions'], [auctionKeys.seller]);

  const allOrders = useMemo(() => orders.data ?? [], [orders.data]);
  const allProducts = useMemo(() => products.data ?? [], [products.data]);
  const allAuctions = useMemo(() => auctions.data ?? [], [auctions.data]);

  const stats = useMemo(
    () =>
      computeSellerDashboard({
        funds: funds.data,
        sales: sales.data,
        orders: allOrders,
        auctions: allAuctions,
        cases: cases.data ?? [],
        program: program.data,
        stock: stock.data ?? [],
        products: allProducts,
        periodDays: period,
      }),
    [funds.data, sales.data, allOrders, allAuctions, cases.data, program.data, stock.data, allProducts, period],
  );

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return { orders: [], products: [] };
    return {
      orders: allOrders
        .filter((o) => `${o.order_number} ${o.first_title ?? ''} ${o.recipient_name}`.toLowerCase().includes(q))
        .slice(0, 3),
      products: allProducts
        .filter((p) => `${p.sku_code} ${p.title}`.toLowerCase().includes(q))
        .slice(0, 4),
    };
  }, [search, allOrders, allProducts]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    setSearchOpen(false);
    if (/^nx-/i.test(q) || searchResults.orders.length > 0) {
      go('seller/orders?q=' + encodeURIComponent(q));
      return;
    }
    go('seller/products');
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <header className="flex flex-col gap-5 border-b border-[#D4B483]/12 pb-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#D4B483]">
            Không gian nhà bán • Living Vault
          </p>
          <h1 className="mt-1.5 font-serif text-[30px] leading-tight tracking-[-0.015em] text-[#F4F5F1] sm:text-[38px]">
            SỔ BỘ KINH DOANH
          </h1>
          <p className="mt-1 text-[13.5px] text-white/65">
            Chào mừng trở lại, <span className="font-medium text-[#DBC39C]">{me?.full_name || 'Nhà ủy thác'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 xl:flex-nowrap">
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
                placeholder="Tìm đơn bán, SKU, hiện vật…"
                aria-label="Tìm kiếm nhanh người bán"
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
                {searchResults.orders.length === 0 && searchResults.products.length === 0 ? (
                  <p className="px-3 py-2 text-[12px] text-white/55">Không tìm thấy đơn bán hoặc sản phẩm khớp.</p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {searchResults.orders.map((o) => (
                      <Link
                        key={o.id}
                        to={'seller/orders/' + o.id}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px] text-white/85 hover:bg-white/5"
                      >
                        <span className="truncate font-medium">#{o.order_number} · {o.first_title}</span>
                        <span className="shrink-0 text-[10.5px] text-[#D4B483]">{orderStatusLabel(o.status)}</span>
                      </Link>
                    ))}
                    {searchResults.products.map((p) => (
                      <Link
                        key={p.id}
                        to={'seller/products/' + p.id + '/edit'}
                        className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[12px] text-white/85 hover:bg-white/5"
                      >
                        <span className="truncate">{p.sku_code} · {p.title}</span>
                        <span className="shrink-0 text-[10.5px] text-[#7DA88F]">{vnd(p.price_amount)}</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setPeriod((cur) => PERIOD_CYCLE[(PERIOD_CYCLE.indexOf(cur) + 1) % PERIOD_CYCLE.length])}
            aria-label={`Lọc kỳ kinh doanh: ${PERIOD_LABELS[period]}`}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4B483]/25 bg-[#141A17]/85 px-4 text-[12px] font-medium text-white/85 transition-colors hover:border-[#D4B483]/60 hover:text-[#D4B483]"
          >
            <Icon name="calendar_today" className="text-[15px] text-[#D4B483]" />
            <span>{PERIOD_LABELS[period]}</span>
          </button>

          {can('PRODUCT.CREATE') && (
            <Link
              to="seller/products/new?mode=sale"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-b from-[#DFC092] to-[#B99665] px-4 text-[12px] font-semibold text-[#0B0F0D] shadow-[0_8px_22px_rgba(212,180,131,0.28)] transition-transform hover:-translate-y-0.5"
            >
              <Icon name="add" className="text-[17px]" />
              <span>Đăng bán mới</span>
            </Link>
          )}

          {can('PAYABLE.VIEW') && (
            <button
              type="button"
              onClick={() => void downloadSalesReport(range.from, range.to)}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4B483]/25 bg-[#141A17]/85 px-4 text-[12px] font-medium text-white/85 transition-colors hover:border-[#D4B483]/60 hover:text-[#D4B483]"
            >
              <Icon name="north_east" className="text-[15px] text-[#D4B483]" />
              <span>Xuất báo cáo</span>
            </button>
          )}
        </div>
      </header>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
        <div className="flex flex-col gap-5 xl:col-span-8">
          {/* Top Row: 3 Bento Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* 1. Doanh thu & Số dư */}
            <BentoCard
              ariaLabel="Doanh thu và số dư"
              testId="bento-seller-revenue"
              to={can('PAYABLE.VIEW') ? 'seller/funds' : 'seller/orders'}
              className="p-5"
            >
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Doanh thu ròng & Số dư" />
                  <TruncatedText
                    as="p"
                    text={vnd(stats.netRevenue)}
                    className="mt-1.5 font-serif text-[26px] tabular-nums text-[#F4F5F1]"
                  />
                </div>
                <Link
                  to="seller/funds"
                  ariaLabel="Mở số dư và rút tiền"
                  onClick={(e) => e.stopPropagation()}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483] transition-all duration-300 group-hover:scale-105 group-hover:border-[#D4B483]/60 group-hover:bg-[#D4B483]/18"
                >
                  <Icon name="account_balance_wallet" className="text-[18px]" />
                </Link>
              </div>
              <TruncatedText
                as="p"
                text={`Khả dụng: ${vnd(stats.available)}${stats.pendingHeld > 0n ? ` • Chờ/giữ: ${vnd(stats.pendingHeld)}` : ''}`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                Khả dụng: <span className="tabular-nums text-white/90">{vnd(stats.available)}</span>
                {stats.pendingHeld > 0n && (
                  <> • Chờ/giữ: <span className="tabular-nums text-[#D4B483]">{vnd(stats.pendingHeld)}</span></>
                )}
              </TruncatedText>
              <div className="mt-auto pt-4">
                <SevenDayBarChart data={stats.revenueBars} />
              </div>
            </BentoCard>

            {/* 2. Hiệu suất đấu giá */}
            <BentoCard
              ariaLabel="Hiệu suất đấu giá"
              testId="bento-seller-auctions"
              to={can('AUCTION.CREATE') ? 'seller/auctions' : 'seller/orders'}
              className="p-5"
            >
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Hiệu suất đấu giá" />
                  <TruncatedText
                    as="p"
                    text={`${stats.wonRatePct}%`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  />
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7DA88F]/30 bg-[#7DA88F]/10 text-[#7DA88F] transition-all duration-300 group-hover:scale-105 group-hover:border-[#7DA88F]/60 group-hover:bg-[#7DA88F]/18">
                  <Icon name="gavel" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`${stats.groups.live.length} đang mở • ${stats.groups.won}/${stats.closedCount} phiên chốt bán`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                <strong className="tabular-nums text-white/90">{stats.groups.live.length}</strong> đang mở •{' '}
                <strong className="tabular-nums text-white/90">{stats.groups.won}</strong>/{stats.closedCount} phiên chốt bán
              </TruncatedText>
              <div className="mt-auto pt-4">
                <WinRateLineChart data={stats.auctionComparison} legendA="Phiên mở" legendB="Chốt thắng" />
              </div>
            </BentoCard>

            {/* 3. Lượt đặt & Kho hiện vật */}
            <BentoCard
              ariaLabel="Tương tác và tồn kho"
              testId="bento-seller-activity"
              to={can('INVENTORY.ADJUST') ? 'seller/inventory' : 'seller/products'}
              className="p-5"
            >
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Tương tác & Tồn kho" />
                  <TruncatedText
                    as="p"
                    text={`${stats.totalBidsReceived} lượt giá`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {stats.totalBidsReceived} <span className="text-[16px] text-white/60">lượt giá</span>
                  </TruncatedText>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483] transition-all duration-300 group-hover:scale-105 group-hover:border-[#D4B483]/55 group-hover:bg-[#D4B483]/18">
                  <Icon name="inventory_2" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`Tồn khả dụng: ${stats.totalAvailableStock}${stats.pendingProducts > 0 ? ` • ${stats.pendingProducts} chờ duyệt` : ''}`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                Tồn khả dụng: <strong className="tabular-nums text-white/90">{stats.totalAvailableStock}</strong>
                {stats.pendingProducts > 0 && (
                  <> • <span className="text-[#D4B483]">{stats.pendingProducts} chờ duyệt</span></>
                )}
              </TruncatedText>
              <div className="mt-auto pt-4">
                <WeeklyBidBarChart data={stats.activityBars} />
              </div>
            </BentoCard>
          </div>

          {/* Bottom Row: 2 Wide Bento Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* 5. Cấp tin cậy & Gói Shop */}
            <BentoCard ariaLabel="Cấp tin cậy và gói người bán" testId="bento-seller-program" to="seller/program" className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Cấp tin cậy & Gói ưu tiên" showArrow={false} />
                  <div className="mt-2 flex min-w-0 flex-wrap items-baseline gap-2.5">
                    <span className="max-w-full min-w-0 font-serif text-[30px] leading-snug text-[#F4F5F1]">
                      <TruncatedText text={stats.program?.limits.level_name ?? 'Cấp 1'} />
                    </span>
                    <span className="inline-flex max-w-full min-w-0 items-center rounded-full border border-[#D4B483]/35 bg-[#D4B483]/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#DBC39C]">
                      <TruncatedText
                        text={
                          stats.program?.limits.package_code && stats.program.limits.package_code !== 'NONE'
                            ? `Gói ${stats.program.limits.package_code}`
                            : stats.program?.limits.verification_status === 'VERIFIED'
                              ? 'Đã xác thực'
                              : 'Tiêu chuẩn'
                        }
                      />
                    </span>
                  </div>
                </div>
                <Link
                  to="seller/program"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
                >
                  Chi tiết
                  <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
              <TruncatedText
                as="p"
                text={`Hoàn tất ${stats.program?.progress.completed_orders ?? 0} đơn • Tỷ lệ khiếu nại ${stats.complaintPct}% • Suất phiên: ${stats.program?.limits.slots ?? 0}`}
                className="mt-2 text-[11.5px] text-white/55"
              >
                Hoàn tất <strong className="tabular-nums text-white/85">{stats.program?.progress.completed_orders ?? 0}</strong> đơn •
                Tỷ lệ khiếu nại <strong className="tabular-nums text-white/85">{stats.complaintPct}%</strong> •
                Suất phiên: <strong className="tabular-nums text-[#D4B483]">{stats.program?.limits.slots ?? 0}</strong>
              </TruncatedText>
              <div className="mt-auto pt-3">
                <ReputationWaveChart points={stats.wavePoints} />
              </div>
            </BentoCard>

            {/* 6. Dòng chảy xử lý đơn & khiếu nại */}
            <BentoCard ariaLabel="Dòng chảy xử lý đơn hàng" testId="bento-seller-flow" to="seller/fulfillment" className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Dòng chảy xử lý đơn hàng" showArrow={false} />
                  <TruncatedText
                    as="p"
                    text={`${stats.awaitingPrepCount + stats.inDeliveryCount + stats.openCasesCount} việc cần theo dõi`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {stats.awaitingPrepCount + stats.inDeliveryCount + stats.openCasesCount}{' '}
                    <span className="text-[15px] text-white/55">việc cần theo dõi</span>
                  </TruncatedText>
                </div>
                <Link
                  to="seller/fulfillment"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
                >
                  Hàng chờ giao
                  <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <BentoStatTile to="seller/fulfillment" label="Chờ chuẩn bị" value={stats.awaitingPrepCount} tone="gold" />
                <BentoStatTile to="seller/shipments" label="Đang giao" value={stats.inDeliveryCount} tone="emerald" />
                <BentoStatTile
                  to="seller/cases"
                  label="Khiếu nại mở"
                  value={stats.openCasesCount}
                  tone={stats.openCasesCount > 0 ? 'coral' : 'neutral'}
                />
              </div>

              <div className="mt-auto min-w-0 pt-4">
                {stats.latestActionOrder ? (
                  <Link
                    to={'seller/orders/' + stats.latestActionOrder.id}
                    onClick={(e) => e.stopPropagation()}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[11.5px] transition-colors hover:border-[#D4B483]/35 hover:bg-white/[0.06]"
                  >
                    <TruncatedText
                      as="span"
                      text={`Gần nhất: #${stats.latestActionOrder.order_number}${stats.latestActionOrder.first_title ? ` · ${stats.latestActionOrder.first_title}` : ''}`}
                      className="min-w-0 flex-1 text-white/80"
                    >
                      Gần nhất: <strong className="text-[#F4F5F1]">#{stats.latestActionOrder.order_number}</strong>
                      {stats.latestActionOrder.first_title ? ` · ${stats.latestActionOrder.first_title}` : ''}
                    </TruncatedText>
                    <span className="shrink-0 font-medium text-[#D4B483]">
                      {orderStatusLabel(stats.latestActionOrder.status)} →
                    </span>
                  </Link>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/10 px-3.5 py-2.5 text-[11.5px] text-white/45">
                    Chưa có đơn hàng cần chuẩn bị — đăng thêm hiện vật hoặc mở phiên đấu giá mới.
                  </div>
                )}
              </div>
            </BentoCard>
          </div>
        </div>

        {/* Right 4 Columns: Spotlight */}
        <div className="xl:col-span-4">
          <PrioritySpotlight
            eyebrow="Tâm điểm bán hàng"
            heading="Phiên & Đơn ưu tiên"
            allTo="seller/auctions"
            allLabel="Quản lý phiên"
            items={stats.spotlightItems}
            emptyIcon="gavel"
            emptyTitle="Chưa có phiên hoặc đơn gấp"
            emptyDescription="Mở phiên đấu giá mới hoặc đăng sản phẩm để thu hút nhà sưu tầm."
            emptyCtaLabel="Tạo phiên đấu giá"
            emptyCtaTo="seller/auctions/new"
          />
        </div>
      </div>
    </div>
  );
}
