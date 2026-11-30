import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { caseQueueQuery } from '../../aftersales/api';
import { moderationQueueQuery } from '../../catalog/api';
import { queueQuery } from '../../chat/api';
import { useSession } from '../../identity/hooks/useSession';
import { applicationQueueQuery } from '../../identity/sellerApplications';
import { reconciliationQuery } from '../../operations/api';
import { holdsQuery, sellerQueueQuery } from '../../program/api';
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
import { computeSupportDashboard } from '../staffModels';

const PERIOD_LABELS: Record<PeriodDays, string> = {
  7: '7 ngày qua',
  30: '30 ngày qua',
  all: 'Toàn bộ kỳ',
};
const PERIOD_CYCLE: PeriodDays[] = [7, 30, 'all'];

export function SupportDashboardPage() {
  const { me, can } = useSession();
  const [period, setPeriod] = useState<PeriodDays>(7);
  const [search, setSearch] = useState('');

  const canCases = can('CASE.HANDLE') || can('CASE.MANAGE_ALL');

  const reconcile = useQuery({ ...reconciliationQuery('all', '', 0), enabled: can('EVENT_LOG.VIEW') });
  // The server accepts owner any | mine | unassigned, and for conversations state active | closed | all.
  const openCases = useQuery({ ...caseQueueQuery('OPEN', '', 'any'), enabled: canCases });
  const reviewCases = useQuery({ ...caseQueueQuery('IN_REVIEW', '', 'any'), enabled: canCases });
  const returnCases = useQuery({ ...caseQueueQuery('AWAITING_RETURN', '', 'any'), enabled: canCases });
  const openChats = useQuery({ ...queueQuery('active', 'any'), enabled: canCases });
  // A queue that did not load is shown as unknown, never as zero or "on time".
  const casesFailed = openCases.isError || reviewCases.isError || returnCases.isError;
  const chatsFailed = openChats.isError;
  const pendingProducts = useQuery({ ...moderationQueueQuery('PENDING'), enabled: can('PRODUCT.MODERATE') });
  const pendingApps = useQuery({ ...applicationQueueQuery('SUBMITTED'), enabled: can('SELLER_APPLICATION.REVIEW') });
  const pendingSellers = useQuery({ ...sellerQueueQuery('PENDING'), enabled: can('SELLER.VERIFY') });
  const openHolds = useQuery({ ...holdsQuery('OPEN'), enabled: can('PAYABLE.HOLD') });

  const stats = useMemo(
    () =>
      computeSupportDashboard({
        reconciliation: reconcile.data?.rows ?? [],
        hasMoreReconcile: reconcile.data?.has_more ?? false,
        openCases: openCases.data ?? [],
        reviewCases: reviewCases.data ?? [],
        returnCases: returnCases.data ?? [],
        openChats: openChats.data ?? [],
        pendingProducts: pendingProducts.data ?? [],
        pendingApps: pendingApps.data ?? [],
        pendingSellers: pendingSellers.data ?? [],
        openHolds: openHolds.data ?? [],
        periodDays: period,
      }),
    [
      reconcile.data,
      openCases.data,
      reviewCases.data,
      returnCases.data,
      openChats.data,
      pendingProducts.data,
      pendingApps.data,
      pendingSellers.data,
      openHolds.data,
      period,
    ],
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    if (/^nx-/i.test(q)) {
      go('operations');
      return;
    }
    go('operations/cases');
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Header */}
      <header className="flex flex-col gap-5 border-b border-[#D4B483]/12 pb-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#D4B483]">
            Trung tâm vận hành & Hậu mãi • Operations
          </p>
          <h1 className="mt-1.5 font-serif text-[30px] leading-tight tracking-[-0.015em] text-[#F4F5F1] sm:text-[38px]">
            SỔ BỘ ĐIỀU PHỐI
          </h1>
          <p className="mt-1 text-[13.5px] text-white/65">
            Chào mừng trở lại, <span className="font-medium text-[#DBC39C]">{me?.full_name || 'Chuyên viên hỗ trợ'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 xl:flex-nowrap">
          <form role="search" onSubmit={handleSearchSubmit} className="relative flex w-full items-center sm:w-64 xl:w-72">
            <Icon name="search" className="pointer-events-none absolute left-3.5 text-[18px] text-[#D4B483]/80" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tra cứu mã đơn, hồ sơ khiếu nại…"
              aria-label="Tìm kiếm nhanh điều phối"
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
            aria-label={`Lọc kỳ vận hành: ${PERIOD_LABELS[period]}`}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4B483]/25 bg-[#141A17]/85 px-4 text-[12px] font-medium text-white/85 transition-colors hover:border-[#D4B483]/60 hover:text-[#D4B483]"
          >
            <Icon name="calendar_today" className="text-[15px] text-[#D4B483]" />
            <span>{PERIOD_LABELS[period]}</span>
          </button>

          <Link
            to="operations"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-b from-[#DFC092] to-[#B99665] px-4 text-[12px] font-semibold text-[#0B0F0D] shadow-[0_8px_22px_rgba(212,180,131,0.28)] transition-transform hover:-translate-y-0.5"
          >
            <Icon name="inbox" className="text-[17px]" />
            <span>Hàng đợi đối soát</span>
          </Link>

          {canCases && (
            <Link
              to="operations/conversations"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#D4B483]/25 bg-[#141A17]/85 px-4 text-[12px] font-medium text-white/85 transition-colors hover:border-[#D4B483]/60 hover:text-[#D4B483]"
            >
              <Icon name="forum" className="text-[15px] text-[#D4B483]" />
              <span>Hộp thư ({chatsFailed ? '—' : stats.openChatsCount})</span>
            </Link>
          )}
        </div>
      </header>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-12">
        <div className="flex flex-col gap-5 xl:col-span-8">
          {/* Top Row */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {/* 1. Hàng đợi đối soát */}
            <BentoCard ariaLabel="Hàng đợi đối soát và sự cố" testId="bento-ops-reconcile" to="operations" className="p-5">
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Đối soát & Sự cố" />
                  <TruncatedText
                    as="p"
                    text={`${stats.reconcileCount}${stats.hasMoreReconcile ? '+' : ''} mục`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {stats.reconcileCount}{stats.hasMoreReconcile ? '+' : ''} <span className="text-[15px] text-white/60">mục</span>
                  </TruncatedText>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483] transition-all duration-300 group-hover:scale-105 group-hover:border-[#D4B483]/55 group-hover:bg-[#D4B483]/18">
                  <Icon name="sync_problem" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`Thanh toán: ${stats.paymentIssues} • Vận chuyển: ${stats.shippingIssues} • Hồ sơ: ${stats.caseOverdueReconcile}`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                Thanh toán: <strong className="text-white/85">{stats.paymentIssues}</strong> • Vận chuyển:{' '}
                <strong className="text-white/85">{stats.shippingIssues}</strong> • Hồ sơ:{' '}
                <strong className="text-[#F7BDB2]">{stats.caseOverdueReconcile}</strong>
              </TruncatedText>
              <div className="mt-auto pt-4">
                <SevenDayBarChart data={stats.incidentBars} formatValue={(v) => `${v} sự cố`} />
              </div>
            </BentoCard>

            {/* 2. Hồ sơ khiếu nại & trả hàng */}
            <BentoCard
              ariaLabel="Hồ sơ khiếu nại và hủy đơn"
              testId="bento-ops-cases"
              to={canCases ? 'operations/cases' : 'operations'}
              className="p-5"
            >
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Khiếu nại & Trả hàng" />
                  <TruncatedText
                    as="p"
                    text={`${casesFailed ? '—' : stats.activeCasesCount} hồ sơ mở`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {casesFailed ? '—' : stats.activeCasesCount} <span className="text-[15px] text-white/60">hồ sơ mở</span>
                  </TruncatedText>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7DA88F]/30 bg-[#7DA88F]/10 text-[#7DA88F] transition-all duration-300 group-hover:scale-105 group-hover:border-[#7DA88F]/60 group-hover:bg-[#7DA88F]/18">
                  <Icon name="support_agent" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`Của tôi: ${stats.mineCasesCount} • Chưa nhận: ${stats.unassignedCasesCount}`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                Của tôi: <strong className="text-white/90">{stats.mineCasesCount}</strong> • Chưa nhận:{' '}
                <strong className="text-[#D4B483]">{stats.unassignedCasesCount}</strong>
              </TruncatedText>
              <div className="mt-auto pt-4">
                <WinRateLineChart data={stats.caseComparison} legendA="Mới mở" legendB="Đang xử lý" />
              </div>
            </BentoCard>

            {/* 3. Hộp thư & Kiểm duyệt */}
            <BentoCard
              ariaLabel="Hộp thư hỗ trợ và kiểm duyệt"
              testId="bento-ops-inbox"
              to={canCases ? 'operations/conversations' : 'operations/moderation'}
              className="p-5"
            >
              <div className="flex min-w-0 items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Hộp thư & Duyệt SP" />
                  <TruncatedText
                    as="p"
                    text={`${chatsFailed ? '—' : stats.openChatsCount} hội thoại`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {chatsFailed ? '—' : stats.openChatsCount} <span className="text-[15px] text-white/60">hội thoại</span>
                  </TruncatedText>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4B483]/25 bg-[#D4B483]/10 text-[#D4B483] transition-all duration-300 group-hover:scale-105 group-hover:border-[#D4B483]/55 group-hover:bg-[#D4B483]/18">
                  <Icon name="forum" className="text-[18px]" />
                </span>
              </div>
              <TruncatedText
                as="p"
                text={`Tin chưa đọc: ${stats.unreadTotal} • SP chờ duyệt: ${stats.pendingModerationCount}`}
                className="mt-1.5 text-[11px] text-white/55"
              >
                Tin chưa đọc: <strong className="text-[#D4B483]">{stats.unreadTotal}</strong> • SP chờ duyệt:{' '}
                <strong className="text-white/90">{stats.pendingModerationCount}</strong>
              </TruncatedText>
              <div className="mt-auto pt-4">
                <WeeklyBidBarChart data={stats.chatBars} />
              </div>
            </BentoCard>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* 5. Độ trễ SLA & Hiệu suất */}
            <BentoCard
              ariaLabel="Hạn xử lý và hiệu suất"
              testId="bento-ops-sla"
              to={canCases ? 'operations/cases' : 'operations'}
              className="p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Hạn xử lý & Kiểm soát" showArrow={false} />
                  <div className="mt-2 flex min-w-0 flex-wrap items-baseline gap-2.5">
                    <span className="shrink-0 font-serif text-[34px] leading-none tabular-nums text-[#F4F5F1]">
                      {casesFailed ? '—' : `${stats.slaHealthyPct}%`}
                    </span>
                    <span
                      className={`inline-flex max-w-full min-w-0 items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold ${
                        stats.overdueTotal > 0
                          ? 'border-[#E0644F]/45 bg-[#E0644F]/15 text-[#F7BDB2]'
                          : 'border-[#7DA88F]/40 bg-[#7DA88F]/15 text-[#A7D3B8]'
                      }`}
                    >
                      <TruncatedText text={casesFailed ? 'Chưa tải được' : stats.overdueTotal > 0 ? `${stats.overdueTotal} việc quá hạn` : 'Đúng hạn'} />
                    </span>
                  </div>
                </div>
                <Link
                  to="operations/cases"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
                >
                  Mở danh sách
                  <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>
              <TruncatedText
                as="p"
                text={`Giữ tiền mở: ${stats.openHoldsCount} • Chờ cấp tin cậy shop: ${stats.pendingSellersCount}`}
                className="mt-2 text-[11.5px] text-white/55"
              >
                Giữ tiền mở: <strong className="text-white/85">{stats.openHoldsCount}</strong> • Chờ cấp tin cậy shop:{' '}
                <strong className="text-white/85">{stats.pendingSellersCount}</strong>
              </TruncatedText>
              <div className="mt-auto pt-3">
                <ReputationWaveChart points={stats.wavePoints} />
              </div>
            </BentoCard>

            {/* 6. Phân luồng tác vụ ưu tiên */}
            <BentoCard
              ariaLabel="Phân luồng tác vụ ưu tiên"
              testId="bento-ops-flow"
              to="operations/moderation"
              className="p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <BentoEyebrow label="Phân luồng Kiểm duyệt" showArrow={false} />
                  <TruncatedText
                    as="p"
                    text={`${stats.pendingModerationCount + stats.pendingAppsCount + stats.openHoldsCount} hồ sơ chờ duyệt`}
                    className="mt-1.5 font-serif text-[28px] tabular-nums text-[#F4F5F1]"
                  >
                    {stats.pendingModerationCount + stats.pendingAppsCount + stats.openHoldsCount}{' '}
                    <span className="text-[15px] text-white/55">hồ sơ chờ duyệt</span>
                  </TruncatedText>
                </div>
                <Link
                  to="operations/moderation"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-[#D4B483] transition-colors group-hover:text-[#EFE0C3] hover:text-[#EFE0C3]"
                >
                  Kiểm duyệt
                  <Icon name="arrow_forward" className="text-[14px] transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <BentoStatTile to="operations/moderation" label="Duyệt sản phẩm" value={stats.pendingModerationCount} tone="gold" />
                <BentoStatTile to="operations/seller-applications" label="Đơn mở shop" value={stats.pendingAppsCount} tone="emerald" />
                <BentoStatTile to="operations/payout-holds" label="Giữ tiền mở" value={stats.openHoldsCount} tone="neutral" />
              </div>

              <div className="mt-auto min-w-0 pt-4">
                {stats.topUnassignedCase ? (
                  <Link
                    to={'operations/cases?case=' + stats.topUnassignedCase.id}
                    onClick={(e) => e.stopPropagation()}
                    className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-[11.5px] transition-colors hover:border-[#D4B483]/35 hover:bg-white/[0.06]"
                  >
                    <TruncatedText
                      as="span"
                      text={`Ưu tiên: #${stats.topUnassignedCase.order_number} · ${stats.topUnassignedCase.summary}`}
                      className="min-w-0 flex-1 text-white/80"
                    >
                      Ưu tiên: <strong className="text-[#F4F5F1]">#{stats.topUnassignedCase.order_number}</strong> ·{' '}
                      {stats.topUnassignedCase.summary}
                    </TruncatedText>
                    <span className="shrink-0 font-medium text-[#D4B483]">Xử lý →</span>
                  </Link>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/10 px-3.5 py-2.5 text-[11.5px] text-white/45">
                    Hiện chưa có hồ sơ khiếu nại tồn đọng chưa nhận.
                  </div>
                )}
              </div>
            </BentoCard>
          </div>
        </div>

        {/* Right 4 Columns: Priority Spotlight */}
        <div className="xl:col-span-4">
          <PrioritySpotlight
            eyebrow="Tâm điểm vận hành"
            heading="Hồ sơ & Sự cố Ưu tiên"
            allTo="operations/cases"
            allLabel="Tất cả hồ sơ"
            items={stats.spotlightItems}
            emptyIcon="verified"
            emptyTitle="Hàng đợi đang thông thoáng"
            emptyDescription="Không có hồ sơ khiếu nại quá hạn hoặc sự cố đối soát mới phát sinh."
            emptyCtaLabel="Xem hàng đợi đối soát"
            emptyCtaTo="operations"
          />
        </div>
      </div>
    </div>
  );
}
