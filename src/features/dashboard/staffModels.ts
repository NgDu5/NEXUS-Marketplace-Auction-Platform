import type { CaseSummary } from '../aftersales/api';
import { CASE_TYPE } from '../aftersales/api';
import type { AuctionEvent, SellerAuction } from '../auctions/types';
import { leadingAmount, sellerGroups } from '../auctions/model';
import type { ModerationRow, Product } from '../catalog/types';
import type { ChatSummary } from '../chat/api';
import type { FundsOverview, SalesReport } from '../funds/types';
import type { Role, UserRow } from '../identity/types';
import type { SellerApplicationRow } from '../identity/sellerApplications';
import type { Stock } from '../inventory/types';
import type { AuditEntry, ReconciliationRow } from '../operations/types';
import type { OrderSummary } from '../orders/types';
import type { RefundRow } from '../payments/api';
import type { Payable } from '../payments/payables';
import type { HoldRow, ProgramOverview, SellerRow } from '../program/types';
import { big, vnd } from '../../shared/lib/format';
import { inPeriod, lastNDays, type DailyMetric, type PeriodDays, type WinRateComparisonPoint } from './model';
import type { SpotlightEntry } from './components/PrioritySpotlight';

const VN = 'Asia/Ho_Chi_Minh';
const vnDayKey = (isoOrDate: string | Date): string =>
  new Date(isoOrDate).toLocaleDateString('en-CA', { timeZone: VN });

/* -------------------------------------------------------------------------- */
/* SELLER DASHBOARD MODEL                                                     */
/* -------------------------------------------------------------------------- */
export function computeSellerDashboard(params: {
  funds: FundsOverview | undefined;
  sales: SalesReport | undefined;
  orders: readonly OrderSummary[];
  auctions: readonly SellerAuction[];
  cases: readonly CaseSummary[];
  program: ProgramOverview | undefined;
  stock: readonly Stock[];
  products: readonly Product[];
  periodDays: PeriodDays;
  now?: Date;
}) {
  const { funds, sales, orders, auctions, cases, program, stock, products, periodDays, now = new Date() } = params;
  const nowMs = now.getTime();
  const days = lastNDays(7, now);

  // 1. Revenue & Funds
  const available = big(funds?.funds.available ?? 0);
  const pendingHeld = big(funds?.funds.pending ?? 0) + big(funds?.funds.held ?? 0);

  const periodOrders = orders.filter(
    (o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED' && inPeriod(o.created_at, periodDays, nowMs),
  );
  const orderPeriodValue = periodOrders.reduce((sum, o) => sum + big(o.total_amount), 0n);
  const netRevenue = sales ? big(sales.totals.net) : orderPeriodValue;

  const dailyRevMap = new Map<string, bigint>(days.map((d) => [d.key, 0n]));
  const dailyOrderCount = new Map<string, number>(days.map((d) => [d.key, 0]));
  for (const row of sales?.rows ?? []) {
    const key = vnDayKey(row.paid_at);
    if (dailyRevMap.has(key)) dailyRevMap.set(key, (dailyRevMap.get(key) ?? 0n) + big(row.net));
  }
  for (const o of orders) {
    if (o.status === 'CANCELLED' || o.status === 'REFUNDED') continue;
    const key = vnDayKey(o.created_at);
    if (dailyOrderCount.has(key)) dailyOrderCount.set(key, (dailyOrderCount.get(key) ?? 0) + 1);
    if (dailyRevMap.has(key) && (!sales || sales.rows.length === 0)) {
      dailyRevMap.set(key, (dailyRevMap.get(key) ?? 0n) + big(o.total_amount));
    }
  }
  const revenueBars: DailyMetric[] = days.map((d) => {
    const val = dailyRevMap.get(d.key) ?? 0n;
    return { key: d.key, label: d.label, amount: Number(val), count: val > 0n ? 1 : 0 };
  });

  // 2. Auction performance
  const groups = sellerGroups(auctions);
  const closedCount = groups.ended.length;
  const wonRatePct = closedCount > 0 ? Math.round((groups.won / closedCount) * 100) : 0;

  const totalByDay = new Map<string, number>(days.map((d) => [d.key, 0]));
  const wonByDay = new Map<string, number>(days.map((d) => [d.key, 0]));
  for (const a of auctions) {
    const key = vnDayKey(a.created_at);
    if (totalByDay.has(key)) totalByDay.set(key, (totalByDay.get(key) ?? 0) + 1);
    if (a.status === 'WON' && a.settled_at) {
      const sk = vnDayKey(a.settled_at);
      if (wonByDay.has(sk)) wonByDay.set(sk, (wonByDay.get(sk) ?? 0) + 1);
    }
  }
  const auctionComparison: WinRateComparisonPoint[] = days.map((d) => ({
    label: d.label,
    participated: totalByDay.get(d.key) ?? 0,
    won: wonByDay.get(d.key) ?? 0,
  }));

  // 3. Activity & Inventory
  const totalBidsReceived = auctions.reduce((sum, a) => sum + Number(a.bid_count || 0), 0);
  const totalAvailableStock = stock.reduce((sum, s) => sum + s.available_quantity, 0);
  const lowStockCount = stock.filter((s) => s.available_quantity <= 1).length;
  const pendingProducts = products.filter((p) => p.moderation_status === 'PENDING').length;

  const activityBars: DailyMetric[] = days.map((d) => {
    const c = (dailyOrderCount.get(d.key) ?? 0) + (totalByDay.get(d.key) ?? 0);
    return { key: d.key, label: d.label, amount: c, count: c };
  });

  // 4. Program & Reputation
  const complaintPct = Math.round((program?.progress.complaint_rate ?? 0) * 1000) / 10;
  const healthScore = Math.max(40, Math.min(100, Math.round(100 - complaintPct * 4)));
  const wavePoints = [
    Math.min(100, healthScore - 3),
    Math.min(100, healthScore - 1),
    healthScore,
    Math.min(100, healthScore + 1),
    healthScore,
    healthScore,
  ];

  // 5. Fulfillment flow
  const awaitingPrep = orders.filter((o) => o.status === 'PAID' || o.status === 'PREPARING');
  const inDelivery = orders.filter((o) => o.status === 'IN_DELIVERY');
  const openCases = cases.filter((c) => c.status !== 'RESOLVED');

  // 6. Spotlight: LIVE/SCHEDULED auctions first, fallback to orders awaiting preparation
  const spotlightItems: SpotlightEntry[] = [];
  for (const a of [...groups.live, ...groups.scheduled].slice(0, 5)) {
    const isLive = a.status === 'ACTIVE';
    spotlightItems.push({
      id: a.id,
      title: a.product_title_snapshot,
      subtitle: `Mã phiên ${a.sku_snapshot} • ${a.bid_count} lượt đặt`,
      badge: isLive ? 'Phiên đang diễn ra' : 'Đã lên lịch',
      tone: isLive ? 'gold' : 'muted',
      metricLabel: a.highest_amount ? 'Giá dẫn đầu hiện tại' : 'Giá khởi điểm',
      metricValue: vnd(leadingAmount(a)),
      helperText: a.reserve_status === 'MET' ? 'Đã đạt giá sàn bảo lưu' : a.reserve_status === 'NOT_MET' ? 'Chưa đạt giá sàn' : `${a.bidder_count} người tham gia`,
      startsAt: a.starts_at,
      endsAt: a.ends_at,
      isScheduled: !isLive,
      imageRef: a.image_ref_snapshot,
      ctaLabel: 'Mở khán phòng đấu giá',
      ctaTo: 'auctions/' + a.id,
    });
  }
  if (spotlightItems.length === 0) {
    for (const o of awaitingPrep.slice(0, 4)) {
      spotlightItems.push({
        id: o.id,
        title: o.first_title ?? `Đơn #${o.order_number}`,
        subtitle: `Đơn #${o.order_number} • ${o.recipient_name}`,
        badge: 'Chờ chuẩn bị giao',
        tone: 'coral',
        metricLabel: 'Giá trị đơn hàng',
        metricValue: vnd(o.total_amount),
        helperText: 'Cần xác nhận đóng gói và bàn giao vận chuyển',
        urgent: true,
        gaugeTopLabel: 'Tác vụ ưu tiên',
        gaugeFallback: 'Đóng gói ngay',
        imageRef: o.first_image,
        icon: 'package_2',
        ctaLabel: 'Chuẩn bị đơn ngay',
        ctaTo: 'seller/orders/' + o.id,
      });
    }
  }

  return {
    available,
    pendingHeld,
    netRevenue,
    revenueBars,
    groups,
    wonRatePct,
    closedCount,
    auctionComparison,
    totalBidsReceived,
    totalAvailableStock,
    lowStockCount,
    pendingProducts,
    activityBars,
    program,
    complaintPct,
    healthScore,
    wavePoints,
    awaitingPrepCount: awaitingPrep.length,
    inDeliveryCount: inDelivery.length,
    openCasesCount: openCases.length,
    latestActionOrder: awaitingPrep[0] ?? orders[0] ?? null,
    spotlightItems,
  };
}

/* -------------------------------------------------------------------------- */
/* SUPPORT / OPERATIONS DASHBOARD MODEL                                       */
/* -------------------------------------------------------------------------- */
export function computeSupportDashboard(params: {
  reconciliation: readonly ReconciliationRow[];
  hasMoreReconcile: boolean;
  openCases: readonly CaseSummary[];
  reviewCases: readonly CaseSummary[];
  returnCases: readonly CaseSummary[];
  openChats: readonly ChatSummary[];
  pendingProducts: readonly ModerationRow[];
  pendingApps: readonly SellerApplicationRow[];
  pendingSellers: readonly SellerRow[];
  openHolds: readonly HoldRow[];
  periodDays: PeriodDays;
  now?: Date;
}) {
  const {
    reconciliation,
    hasMoreReconcile,
    openCases,
    reviewCases,
    returnCases,
    openChats,
    pendingProducts,
    pendingApps,
    pendingSellers,
    openHolds,
    periodDays,
    now = new Date(),
  } = params;

  const nowMs = now.getTime();
  const days = lastNDays(7, now);

  const allActiveCases = [...openCases, ...reviewCases, ...returnCases];
  const filteredReconcile = reconciliation.filter((r) => inPeriod(r.since, periodDays, nowMs));
  const filteredCases = allActiveCases.filter((c) => inPeriod(c.opened_at, periodDays, nowMs));

  const paymentIssues = reconciliation.filter((r) => r.kind === 'payment').length;
  const shippingIssues = reconciliation.filter((r) => r.kind === 'shipping').length;
  const caseOverdueReconcile = reconciliation.filter((r) => r.kind === 'case').length;
  const overdueTotal = allActiveCases.filter((c) => c.overdue).length + reconciliation.filter((r) => r.due_at && Date.parse(r.due_at) <= nowMs).length;

  // 7-day incident volume bar chart
  const incidentMap = new Map<string, number>(days.map((d) => [d.key, 0]));
  for (const r of reconciliation) {
    const k = vnDayKey(r.since);
    if (incidentMap.has(k)) incidentMap.set(k, (incidentMap.get(k) ?? 0) + 1);
  }
  for (const c of allActiveCases) {
    const k = vnDayKey(c.opened_at);
    if (incidentMap.has(k)) incidentMap.set(k, (incidentMap.get(k) ?? 0) + 1);
  }
  const incidentBars: DailyMetric[] = days.map((d) => {
    const c = incidentMap.get(d.key) ?? 0;
    return { key: d.key, label: d.label, amount: c, count: c };
  });

  // Case comparison line chart (new OPEN vs handled IN_REVIEW/AWAITING_RETURN)
  const openMap = new Map<string, number>(days.map((d) => [d.key, 0]));
  const handlingMap = new Map<string, number>(days.map((d) => [d.key, 0]));
  for (const c of openCases) {
    const k = vnDayKey(c.opened_at);
    if (openMap.has(k)) openMap.set(k, (openMap.get(k) ?? 0) + 1);
  }
  for (const c of [...reviewCases, ...returnCases]) {
    const k = vnDayKey(c.opened_at);
    if (handlingMap.has(k)) handlingMap.set(k, (handlingMap.get(k) ?? 0) + 1);
  }
  const caseComparison: WinRateComparisonPoint[] = days.map((d) => ({
    label: d.label,
    participated: openMap.get(d.key) ?? 0,
    won: handlingMap.get(d.key) ?? 0,
  }));

  // Chats & Moderation activity
  const unreadTotal = openChats.reduce((sum, ch) => sum + ch.unread, 0);
  const chatMap = new Map<string, number>(days.map((d) => [d.key, 0]));
  for (const ch of openChats) {
    const k = vnDayKey(ch.last_message_at);
    if (chatMap.has(k)) chatMap.set(k, (chatMap.get(k) ?? 0) + 1);
  }
  const chatBars: DailyMetric[] = days.map((d) => {
    const c = chatMap.get(d.key) ?? 0;
    return { key: d.key, label: d.label, amount: c, count: c };
  });

  const totalActiveWork = allActiveCases.length + reconciliation.length;
  const slaHealthyPct = totalActiveWork > 0 ? Math.max(0, Math.round(((totalActiveWork - overdueTotal) / totalActiveWork) * 100)) : 100;
  const wavePoints = [
    Math.min(100, slaHealthyPct),
    Math.max(40, slaHealthyPct - 2),
    slaHealthyPct,
    Math.min(100, slaHealthyPct + 1),
    slaHealthyPct,
    slaHealthyPct,
  ];

  // Spotlight priority items: overdue cases first, then open unassigned cases, then reconciliation rows
  const sortedCases = [...allActiveCases].sort((a, b) => Number(b.overdue) - Number(a.overdue) || (a.due_at ?? a.opened_at).localeCompare(b.due_at ?? b.opened_at));
  const spotlightItems: SpotlightEntry[] = [];
  for (const c of sortedCases.slice(0, 4)) {
    spotlightItems.push({
      id: 'case-' + c.id,
      title: `Đơn #${c.order_number} · ${CASE_TYPE[c.case_type]}`,
      subtitle: c.summary || 'Hồ sơ cần xem xét',
      badge: c.overdue ? 'Quá hạn xử lý' : c.assigned ? 'Đang xử lý' : 'Chưa nhận xử lý',
      tone: c.overdue ? 'coral' : c.assigned ? 'gold' : 'emerald',
      metricLabel: 'Trạng thái hồ sơ',
      metricValue: c.status === 'OPEN' ? 'Mới mở' : c.status === 'IN_REVIEW' ? 'Đang xử lý' : 'Chờ trả hàng',
      helperText: c.mine ? 'Bạn đang phụ trách hồ sơ này' : 'Nhận xử lý và phản hồi các bên',
      startsAt: c.opened_at,
      endsAt: c.due_at,
      urgent: c.overdue,
      gaugeTopLabel: c.due_at ? undefined : 'Hàng đợi ưu tiên',
      gaugeFallback: c.overdue ? 'Quá hạn xử lý' : 'Cần xử lý',
      icon: c.overdue ? 'warning' : 'support_agent',
      ctaLabel: 'Mở hồ sơ ngay',
      ctaTo: 'operations/cases?case=' + c.id,
    });
  }
  for (const r of reconciliation.slice(0, Math.max(0, 5 - spotlightItems.length))) {
    spotlightItems.push({
      id: 'rec-' + r.kind + '-' + r.order_id,
      title: `Đối soát #${r.order_number}`,
      subtitle: `${r.kind.toUpperCase()} • ${r.reason}`,
      badge: 'Cần đối soát',
      tone: 'gold',
      metricLabel: 'Nguồn sự cố',
      metricValue: r.provider ?? r.kind.toUpperCase(),
      helperText: 'Kiểm tra bản ghi thanh toán hoặc vận đơn với đối tác',
      startsAt: r.since,
      endsAt: r.due_at,
      gaugeTopLabel: r.due_at ? undefined : 'Hàng đợi đối soát',
      gaugeFallback: 'Kiểm tra ngay',
      icon: 'sync_problem',
      ctaLabel: 'Mở hàng đợi đối soát',
      ctaTo: 'operations',
    });
  }

  return {
    reconcileCount: filteredReconcile.length,
    hasMoreReconcile,
    paymentIssues,
    shippingIssues,
    caseOverdueReconcile,
    overdueTotal,
    incidentBars,
    activeCasesCount: filteredCases.length,
    mineCasesCount: allActiveCases.filter((c) => c.mine).length,
    unassignedCasesCount: allActiveCases.filter((c) => !c.assigned).length,
    caseComparison,
    openChatsCount: openChats.length,
    unreadTotal,
    chatBars,
    pendingModerationCount: pendingProducts.length,
    pendingAppsCount: pendingApps.length,
    pendingSellersCount: pendingSellers.length,
    openHoldsCount: openHolds.length,
    slaHealthyPct,
    wavePoints,
    topUnassignedCase: sortedCases.find((c) => !c.assigned) ?? sortedCases[0] ?? null,
    spotlightItems,
  };
}

/* -------------------------------------------------------------------------- */
/* ADMIN DASHBOARD MODEL                                                      */
/* -------------------------------------------------------------------------- */
export function computeAdminDashboard(params: {
  orders: readonly OrderSummary[];
  refunds: readonly RefundRow[];
  payables: readonly Payable[];
  users: readonly UserRow[];
  roles: readonly Role[];
  auctions: readonly { id: string; status: string; product_title_snapshot: string; sku_snapshot: string; image_ref_snapshot: string; highest_amount: string | null; starting_price: string; bid_count: string; starts_at: string; ends_at: string }[];
  events: readonly AuctionEvent[];
  audit: readonly AuditEntry[];
  pendingApps: readonly SellerApplicationRow[];
  pendingModeration: readonly ModerationRow[];
  reconciliation: readonly ReconciliationRow[];
  periodDays: PeriodDays;
  now?: Date;
}) {
  const {
    orders,
    refunds,
    payables,
    users,
    roles,
    auctions,
    events,
    audit,
    pendingApps,
    pendingModeration,
    reconciliation,
    periodDays,
    now = new Date(),
  } = params;

  const nowMs = now.getTime();
  const days = lastNDays(7, now);

  // 1. GMV & Fees
  const validOrders = orders.filter((o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED' && inPeriod(o.created_at, periodDays, nowMs));
  const gmvTotal = validOrders.reduce((sum, o) => sum + big(o.total_amount), 0n);
  const platformFees = payables.reduce((sum, p) => sum + big(p.platform_fee), 0n);
  const pendingPayablesTotal = payables.filter((p) => p.status === 'PENDING').reduce((sum, p) => sum + big(p.net_amount), 0n);

  const gmvByDay = new Map<string, bigint>(days.map((d) => [d.key, 0n]));
  const ordersByDay = new Map<string, number>(days.map((d) => [d.key, 0]));
  for (const o of orders) {
    if (o.status === 'CANCELLED' || o.status === 'REFUNDED') continue;
    const k = vnDayKey(o.created_at);
    if (gmvByDay.has(k)) gmvByDay.set(k, (gmvByDay.get(k) ?? 0n) + big(o.total_amount));
    if (ordersByDay.has(k)) ordersByDay.set(k, (ordersByDay.get(k) ?? 0) + 1);
  }
  const gmvBars: DailyMetric[] = days.map((d) => {
    const val = gmvByDay.get(d.key) ?? 0n;
    return { key: d.key, label: d.label, amount: Number(val), count: val > 0n ? 1 : 0 };
  });

  // 2. Refunds & Reconciliation
  const requestedRefunds = refunds.filter((r) => r.status === 'REQUESTED');
  const unknownRefunds = refunds.filter((r) => r.status === 'UNKNOWN');
  const succeededRefunds = refunds.filter((r) => r.status === 'SUCCEEDED');
  const pendingRefundAmount = [...requestedRefunds, ...unknownRefunds].reduce((sum, r) => sum + big(r.amount), 0n);

  const refundsByDay = new Map<string, number>(days.map((d) => [d.key, 0]));
  for (const r of refunds) {
    const k = vnDayKey(r.requested_at);
    if (refundsByDay.has(k)) refundsByDay.set(k, (refundsByDay.get(k) ?? 0) + 1);
  }
  const orderRefundComparison: WinRateComparisonPoint[] = days.map((d) => ({
    label: d.label,
    participated: ordersByDay.get(d.key) ?? 0,
    won: refundsByDay.get(d.key) ?? 0,
  }));

  // 3. Ecosystem & Audit Activity
  const activeBuyers = users.filter((u) => u.role === 'BUYER' && u.status === 'ACTIVE').length;
  const activeSellers = users.filter((u) => u.role === 'SELLER' && u.status === 'ACTIVE').length;
  const disabledUsers = users.filter((u) => u.status === 'DISABLED').length;
  const liveAuctions = auctions.filter((a) => a.status === 'ACTIVE');
  const runningEvents = events.filter((e) => e.phase === 'RUNNING');

  const auditByDay = new Map<string, number>(days.map((d) => [d.key, 0]));
  for (const a of audit) {
    const k = vnDayKey(a.occurred_at);
    if (auditByDay.has(k)) auditByDay.set(k, (auditByDay.get(k) ?? 0) + 1);
  }
  const auditBars: DailyMetric[] = days.map((d) => {
    const c = (auditByDay.get(d.key) ?? 0) + (ordersByDay.get(d.key) ?? 0);
    return { key: d.key, label: d.label, amount: c, count: c };
  });

  // 4. Health wave
  const totalCheck = Math.max(1, orders.length + refunds.length);
  const friction = reconciliation.length + unknownRefunds.length;
  const systemHealthPct = Math.max(60, Math.min(100, Math.round(((totalCheck - friction) / totalCheck) * 100)));
  const wavePoints = [
    Math.max(60, systemHealthPct - 2),
    systemHealthPct,
    Math.min(100, systemHealthPct + 1),
    systemHealthPct,
    systemHealthPct,
    systemHealthPct,
  ];

  // 5. Spotlight: pending/unknown refunds -> pending seller applications -> live auctions
  const spotlightItems: SpotlightEntry[] = [];
  for (const r of [...unknownRefunds, ...requestedRefunds].slice(0, 3)) {
    const isUnknown = r.status === 'UNKNOWN';
    spotlightItems.push({
      id: 'refund-' + r.id,
      title: `Hoàn tiền đơn #${r.order_number}`,
      subtitle: `${r.buyer_name ?? 'Người mua'} • ${r.reason_code}`,
      badge: isUnknown ? 'VNPAY chưa rõ kết quả' : 'Chờ Admin duyệt hoàn',
      tone: isUnknown ? 'coral' : 'gold',
      metricLabel: 'Số tiền hoàn yêu cầu',
      metricValue: vnd(r.amount),
      helperText: isUnknown ? 'Cần đối chiếu chứng từ để đóng thủ công' : 'Duyệt hoàn ngay vào ví người mua',
      urgent: isUnknown,
      gaugeTopLabel: isUnknown ? 'Xử lý ngoại lệ' : 'Chờ phê duyệt',
      gaugeFallback: isUnknown ? 'Đóng thủ công' : 'Duyệt hoàn',
      icon: isUnknown ? 'gavel' : 'currency_exchange',
      ctaLabel: 'Duyệt hoàn tiền ngay',
      ctaTo: 'admin/refunds',
    });
  }
  for (const app of pendingApps.slice(0, 2)) {
    spotlightItems.push({
      id: 'app-' + app.application.id,
      title: app.application.shop_name,
      subtitle: `${app.applicant_name} • ${app.application.payout_bank}`,
      badge: 'Hồ sơ mở shop mới',
      tone: 'emerald',
      metricLabel: 'Loại hình đăng ký',
      metricValue: app.application.applicant_type === 'BUSINESS' ? 'Doanh nghiệp' : app.application.applicant_type === 'HOUSEHOLD' ? 'Hộ kinh doanh' : 'Cá nhân',
      helperText: `Ảnh hồ sơ đính kèm: ${app.application.documents?.length ?? 0}`,
      gaugeTopLabel: 'Chờ xét duyệt',
      gaugeFallback: 'Duyệt hồ sơ',
      icon: 'how_to_reg',
      ctaLabel: 'Xét duyệt người bán',
      ctaTo: 'operations/seller-applications',
    });
  }
  for (const a of liveAuctions.slice(0, Math.max(1, 5 - spotlightItems.length))) {
    spotlightItems.push({
      id: 'auc-' + a.id,
      title: a.product_title_snapshot,
      subtitle: `Phiên ${a.sku_snapshot} • ${a.bid_count} lượt đặt`,
      badge: 'Phiên đang diễn ra',
      tone: 'gold',
      metricLabel: a.highest_amount ? 'Giá dẫn đầu' : 'Giá khởi điểm',
      metricValue: vnd(a.highest_amount ?? a.starting_price),
      startsAt: a.starts_at,
      endsAt: a.ends_at,
      imageRef: a.image_ref_snapshot,
      ctaLabel: 'Giám sát phiên đấu',
      ctaTo: 'auctions/' + a.id,
    });
  }

  return {
    gmvTotal,
    validOrderCount: validOrders.length,
    platformFees,
    pendingPayablesTotal,
    gmvBars,
    requestedCount: requestedRefunds.length,
    unknownCount: unknownRefunds.length,
    succeededCount: succeededRefunds.length,
    pendingRefundAmount,
    orderRefundComparison,
    usersCount: users.length,
    activeBuyers,
    activeSellers,
    disabledUsers,
    rolesCount: roles.length,
    liveAuctionsCount: liveAuctions.length,
    runningEventsCount: runningEvents.length,
    auditBars,
    auditCount: audit.length,
    latestAudit: audit[0] ?? null,
    systemHealthPct,
    wavePoints,
    pendingAppsCount: pendingApps.length,
    pendingModerationCount: pendingModeration.length,
    reconcileCount: reconciliation.length,
    spotlightItems,
  };
}

export function buildAdminGmvCsv(orders: readonly OrderSummary[], periodDays: PeriodDays): string {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const rows: string[][] = [['Thời gian', 'Mã đơn', 'Nguồn', 'Tổng tiền (VND)', 'Phí giao hàng (VND)', 'Trạng thái']];
  for (const o of orders) {
    if (!inPeriod(o.created_at, periodDays)) continue;
    rows.push([o.created_at, o.order_number, o.source, o.total_amount, o.shipping_fee, o.status]);
  }
  return '\uFEFF' + rows.map((r) => r.map(escape).join(',')).join('\r\n');
}
