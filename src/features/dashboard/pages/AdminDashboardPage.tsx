import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auctionEventsQuery, auctionsQuery } from '../../auctions/api';
import { moderationQueueQuery } from '../../catalog/api';
import { useSession } from '../../identity/hooks/useSession';
import { rolesQuery, usersQuery } from '../../identity/api';
import { applicationQueueQuery } from '../../identity/sellerApplications';
import { auditQuery, reconciliationQuery } from '../../operations/api';
import { ordersQuery } from '../../orders/api';
import { refundsQuery } from '../../payments/api';
import { allPayablesQuery } from '../../payments/payables';
import { liveAware } from '../../../shared/live/live';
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
import { buildAdminGmvCsv, computeAdminDashboard } from '../staffModels';

const PERIOD_LABELS: Record<PeriodDays, string> = {
  7: '7 ngày qua',
  30: '30 ngày qua',
  all: 'Toàn bộ kỳ',
};
const PERIOD_CYCLE: PeriodDays[] = [7, 30, 'all'];

export function AdminDashboardPage() {
  const { me, can } = useSession();
  const [period, setPeriod] = useState<PeriodDays>(7);
  const [search, setSearch] = useState('');

  const orders = useQuery({ ...ordersQuery('operations', 15000), enabled: can('ORDER.VIEW_ALL') });
  const refunds = useQuery({ ...refundsQuery(''), enabled: can('REFUND.APPROVE') });
  const payables = useQuery({ ...allPayablesQuery(''), enabled: can('PAYOUT.APPROVE') });
  const users = useQuery({ ...usersQuery('', '', '', 0), enabled: can('USER.LIST') });
  const roles = useQuery(rolesQuery(can('ROLE.LIST')));
  const auctions = useQuery(auctionsQuery(liveAware(30000, 5000)));
  const events = useQuery(auctionEventsQuery(liveAware(30000, 5000)));
  const audit = useQuery({ ...auditQuery({ enabled: can('AUDIT_LOG.VIEW') }) });
  const pendingApps = useQuery({ ...applicationQueueQuery('SUBMITTED'), enabled: can('SELLER_APPLICATION.REVIEW') });
  const pendingModeration = useQuery({ ...moderationQueueQuery('PENDING'), enabled: can('PRODUCT.MODERATE') });
  const reconcile = useQuery({ ...reconciliationQuery('all', '', 0), enabled: can('EVENT_LOG.VIEW') });

  const allOrders = useMemo(() => orders.data ?? [], [orders.data]);

  const stats = useMemo(
    () =>
      computeAdminDashboard({
        orders: allOrders,
        refunds: refunds.data ?? [],
        payables: payables.data ?? [],
        users: users.data ?? [],
        roles: roles.data ?? [],
        auctions: auctions.data ?? [],
        events: events.data ?? [],
        audit: audit.data ?? [],
        pendingApps: pendingApps.data ?? [],
        pendingModeration: pendingModeration.data ?? [],
        reconciliation: reconcile.data?.rows ?? [],
        periodDays: period,
      }),
    [
      allOrders,
      refunds.data,
      payables.data,
      users.data,
      roles.data,
      auctions.data,
      events.data,
      audit.data,
      pendingApps.data,
      pendingModeration.data,
      reconcile.data,
      period,
    ],
  );

  const handleExportCsv = () => {
    const csv = buildAdminGmvCsv(allOrders, period);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-admin-gmv-${period === 'all' ? 'all' : `${period}d`}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    if (/^nx-/i.test(q)) {
      go('operations/orders?q=' + encodeURIComponent(q));
      return;
    }
    go('admin/users');
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <header className="flex flex-col gap-5 border-b border-[#D4B483]/12 pb-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#D4B483]">
            Trung tâm quản trị hệ thống • NEXUS Governance
          </p>
          <h1 className="mt-1.5 font-serif text-[30px] leading-tight tracking-[-0.015em] text-[#F4F5F1] sm:text-[38px]">
            SỔ BỘ QUẢN TRỊ
          </h1>
          <p className="mt-1 text-[13.5px] text-white/65">
            Chào mừng trở lại, <span className="font-medium text-[#DBC39C]">{me?.full_name || 'Quản trị viên'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 xl:flex-nowrap">
          <form role="search" onSubmit={handleSearchSubmit} className="relative flex w-full items-center sm:w-64 xl:w-72">
            <Icon name="search" className="pointer-events-none absolute left-3.5 text-[18px] text-[#D4B483]/80" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm mã đơn NX-, email người dùng…"
              aria-label="Tìm kiếm nhanh quản trị"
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

          <button
            type="button"
            onClick={() => setPeriod((cur) => PERIOD_CYCLE[(PERIOD_CYCLE.indexOf(cur) + 1) % PERIOD_CYCLE.length])}
            aria-label={`Lọc kỳ quản trị: ${PERIOD_LABELS[period]}`}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4B483]/25 bg-[#141A17]/85 px-4 text-[12px] font-medium text-white/85 transition-colors hover:border-[#D4B483]/60 hover:text-[#D4B483]"
          >
            <Icon name="calendar_today" className="text-[15px] text-[#D4B483]" />
            <span>{PERIOD_LABELS[period]}</span>
          </button>

          {can('REFUND.APPROVE') && (
            <Link
              to="admin/refunds"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-b from-[#DFC092] to-[#B99665] px-4 text-[12px] font-semibold text-[#0B0F0D] shadow-[0_8px_22px_rgba(212,180,131,0.28)] transition-transform hover:-translate-y-0.5"
            >
              <Icon name="currency_exchange" className="text-[16px]" />
              <span>Duyệt hoàn ({stats.requestedCount + stats.unknownCount})</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4B483]/25 bg-[#141A17]/85 px-4 text-[12px] font-medium text-white/85 transition-colors hover:border-[#D4B483]/60 hover:text-[#D4B483]"
          >
            <Icon name="north_east" className="text-[15px] text-[#D4B483]" />
            <span>Xuất doanh số</span>
          </button>
        </div>
      </header>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
        <div className="flex flex-col gap-5 xl:col-span-8">
          {/* Top Row */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* 1. GMV & Phí sàn */}
            <BentoCard
              ariaLabel="Tổng giá trị giao dịch và phí sàn"
              testId="bento-admin-gmv"
              to={can('PAYOUT.APPROVE') ? 'admin/payables' : 'operations/orders'}
              className="p-5"
            >
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Doanh số & Phí sàn" />
                  <TruncatedText
                    as="p"
                    text={vnd(stats.gmvTotal)}
                    className="mt-1.5 font-serif text-[26px] tabular-nums text-[#F4F5F1]"
                  />
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483] transition-all duration-300 group-hover:scale-105 group-hover:border-[#D4B483]/55 group-hover:bg-[#D4B483]/18">
                  <Icon name="payments" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`Phí sàn: ${vnd(stats.platformFees)} • Chờ chi: ${vnd(stats.pendingPayablesTotal)}`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                Phí sàn: <span className="tabular-nums text-white/90">{vnd(stats.platformFees)}</span> •
                Chờ chi: <span className="tabular-nums text-[#D4B483]">{vnd(stats.pendingPayablesTotal)}</span>
              </TruncatedText>
              <div className="mt-auto pt-4">
                <SevenDayBarChart data={stats.gmvBars} />
              </div>
            </BentoCard>

            {/* 2. Hoàn tiền & Đối soát */}
            <BentoCard
              ariaLabel="Hoàn tiền và đối soát"
              testId="bento-admin-refunds"
              to={can('REFUND.APPROVE') ? 'admin/refunds' : 'operations'}
              className="p-5"
            >
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Hoàn tiền & Đối soát" />
                  <TruncatedText
                    as="p"
                    text={`${stats.requestedCount + stats.unknownCount} chờ xử lý`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {stats.requestedCount + stats.unknownCount} <span className="text-[15px] text-white/60">chờ xử lý</span>
                  </TruncatedText>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7DA88F]/30 bg-[#7DA88F]/10 text-[#7DA88F] transition-all duration-300 group-hover:scale-105 group-hover:border-[#7DA88F]/60 group-hover:bg-[#7DA88F]/18">
                  <Icon name="currency_exchange" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`Chờ duyệt: ${stats.requestedCount} • Chưa rõ: ${stats.unknownCount} • Đã hoàn: ${stats.succeededCount}`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                Chờ duyệt: <strong className="text-white/90">{stats.requestedCount}</strong> • Chưa rõ:{' '}
                <strong className="text-[#F7BDB2]">{stats.unknownCount}</strong> • Đã hoàn:{' '}
                <strong className="text-[#7DA88F]">{stats.succeededCount}</strong>
              </TruncatedText>
              <div className="mt-auto pt-4">
                <WinRateLineChart data={stats.orderRefundComparison} legendA="Đơn hàng" legendB="Hoàn tiền" />
              </div>
            </BentoCard>

            {/* 3. Tài khoản & Phiên đấu giá */}
            <BentoCard
              ariaLabel="Hệ sinh thái tài khoản và phiên"
              testId="bento-admin-users"
              to="admin/users"
              className="p-5"
            >
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Tài khoản & Phiên đang mở" />
                  <TruncatedText
                    as="p"
                    text={`${stats.usersCount} người dùng`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {stats.usersCount} <span className="text-[15px] text-white/60">người dùng</span>
                  </TruncatedText>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483] transition-all duration-300 group-hover:scale-105 group-hover:border-[#D4B483]/55 group-hover:bg-[#D4B483]/18">
                  <Icon name="group" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`${stats.activeBuyers} mua • ${stats.activeSellers} bán • ${stats.liveAuctionsCount} phiên đang mở`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                {stats.activeBuyers} mua • {stats.activeSellers} bán •{' '}
                <strong className="text-[#D4B483]">{stats.liveAuctionsCount} phiên LIVE</strong>
              </TruncatedText>
              <div className="mt-auto pt-4">
                <WeeklyBidBarChart data={stats.auditBars} />
              </div>
            </BentoCard>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* 5. Sức khỏe hệ thống & Audit */}
            <BentoCard
              ariaLabel="Sức khỏe hệ thống và kiểm toán"
              testId="bento-admin-audit"
              to={can('AUDIT_LOG.VIEW') ? 'admin/audit' : 'operations'}
              className="p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Ổn định Hệ thống & Audit" showArrow={false} />
                  <div className="mt-2 flex min-w-0 flex-wrap items-baseline gap-2.5">
                    <span className="shrink-0 font-serif text-[34px] leading-none tabular-nums text-[#F4F5F1]">
                      {stats.systemHealthPct}%
                    </span>
                    <span className="inline-flex max-w-full min-w-0 items-center rounded-full border border-[#D4B483]/35 bg-[#D4B483]/12 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#DBC39C]">
                      <TruncatedText text={`${stats.rolesCount} vai trò`} />
                    </span>
                  </div>
                </div>
                <Link
                  to="admin/audit"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
                >
                  Nhật ký kiểm toán
                  <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
              <TruncatedText
                as="p"
                text={`${stats.auditCount} bản ghi kiểm toán • ${stats.reconcileCount} cảnh báo đối soát • ${stats.disabledUsers} TK khóa`}
                className="mt-2 text-[11.5px] text-white/55"
              />
              <div className="mt-auto pt-3">
                <ReputationWaveChart points={stats.wavePoints} />
              </div>
            </BentoCard>

            {/* 6. Dòng chảy Phê duyệt Quản trị */}
            <BentoCard
              ariaLabel="Dòng chảy phê duyệt quản trị"
              testId="bento-admin-flow"
              to={can('ORDER.VIEW_ALL') ? 'operations/orders' : 'admin/refunds'}
              className="p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Phê duyệt & Điều hành" showArrow={false} />
                  <TruncatedText
                    as="p"
                    text={`${stats.requestedCount + stats.unknownCount + stats.pendingAppsCount + stats.pendingModerationCount} mục chờ duyệt`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {stats.requestedCount + stats.unknownCount + stats.pendingAppsCount + stats.pendingModerationCount}{' '}
                    <span className="text-[15px] text-white/55">mục chờ duyệt</span>
                  </TruncatedText>
                </div>
                <Link
                  to="operations/orders"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
                >
                  Tất cả đơn
                  <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <BentoStatTile to="admin/refunds" label="Duyệt hoàn tiền" value={stats.requestedCount + stats.unknownCount} tone="gold" />
                <BentoStatTile
                  to="operations/seller-applications"
                  label="Mở shop & Duyệt SP"
                  value={stats.pendingAppsCount + stats.pendingModerationCount}
                  tone="emerald"
                />
                <BentoStatTile to="admin/auction-events" label="Sự kiện đang chạy" value={stats.runningEventsCount} tone="neutral" />
              </div>
            </BentoCard>
          </div>
        </div>

        {/* Right 4 Columns: Priority Spotlight */}
        <div className="xl:col-span-4">
          <PrioritySpotlight
            eyebrow="Tâm điểm quản trị"
            heading="Phê duyệt & phiên đang mở"
            allTo="admin/refunds"
            allLabel="Hoàn tiền & Công nợ"
            items={stats.spotlightItems}
            emptyIcon="admin_panel_settings"
            emptyTitle="Chưa có khoản chờ phê duyệt"
            emptyDescription="Mọi yêu cầu hoàn tiền, hồ sơ người bán và phiên đấu giá đều đang ổn định."
            emptyCtaLabel="Mở lịch phiên đấu giá"
            emptyCtaTo="admin/auction-events"
          />
        </div>
      </div>
    </div>
  );
}
