import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionContext, type SessionState } from '../identity/hooks/useSession';
import { WorkspaceShell } from '../../app/layouts/WorkspaceShell';
import { AppHeader } from '../../app/layouts/AppHeader';
import { NAV } from '../../app/layouts/nav';
import { homeFor } from '../identity/workspaces';
import { BuyerDashboardPage } from './pages/BuyerDashboardPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { SupportDashboardPage } from './pages/SupportDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { SupportWidget } from '../chat/components/SupportWidget';
import { OrderFilterBar } from '../orders/components/OrderFilterBar';

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });

const buyerSession: SessionState = {
  signed: true,
  me: {
    id: 'buyer-1',
    email: 'collector@nexus.vn',
    full_name: 'Nguyễn Minh Quân',
    phone: '0901234567',
    delivery_address: null,
    status: 'ACTIVE',
    version: 1,
    role: 'BUYER',
    seller_approved: null,
    permissions: ['ORDER.LIST', 'ORDER.VIEW', 'CART.MANAGE', 'AUCTION.BID', 'WALLET.VIEW', 'REPUTATION.VIEW', 'ADDRESS.MANAGE', 'CASE.OPEN'],
  },
  pending: false,
  error: null,
  can: (p: string) =>
    ['ORDER.LIST', 'ORDER.VIEW', 'CART.MANAGE', 'AUCTION.BID', 'WALLET.VIEW', 'REPUTATION.VIEW', 'ADDRESS.MANAGE', 'CASE.OPEN'].includes(p),
  workspace: 'buyer',
  sellerReady: false,
};

const sellerSession: SessionState = {
  signed: true,
  me: {
    id: 'seller-1',
    email: 'seller@nexus.vn',
    full_name: 'Trần Bảo Ngọc',
    phone: '0902223344',
    delivery_address: null,
    status: 'ACTIVE',
    version: 1,
    role: 'SELLER',
    seller_approved: true,
    permissions: ['PRODUCT.CREATE', 'PRODUCT.UPDATE', 'ORDER.LIST', 'ORDER.VIEW', 'AUCTION.CREATE', 'PAYABLE.VIEW', 'SELLER.PROGRAM.VIEW', 'INVENTORY.ADJUST', 'CASE.RESPOND', 'COUPON.SHOP'],
  },
  pending: false,
  error: null,
  can: (p: string) =>
    ['PRODUCT.CREATE', 'PRODUCT.UPDATE', 'ORDER.LIST', 'ORDER.VIEW', 'AUCTION.CREATE', 'PAYABLE.VIEW', 'SELLER.PROGRAM.VIEW', 'INVENTORY.ADJUST', 'CASE.RESPOND', 'COUPON.SHOP'].includes(p),
  workspace: 'seller',
  sellerReady: true,
};

const supportSession: SessionState = {
  signed: true,
  me: {
    id: 'support-1',
    email: 'support@nexus.vn',
    full_name: 'Lê Thu Hà',
    phone: '0903334455',
    delivery_address: null,
    status: 'ACTIVE',
    version: 1,
    role: 'SUPPORT',
    seller_approved: null,
    permissions: ['EVENT_LOG.VIEW', 'CASE.HANDLE', 'CASE.MANAGE_ALL', 'PRODUCT.MODERATE', 'SELLER_APPLICATION.REVIEW', 'SELLER.VERIFY', 'PAYABLE.HOLD'],
  },
  pending: false,
  error: null,
  can: (p: string) =>
    ['EVENT_LOG.VIEW', 'CASE.HANDLE', 'CASE.MANAGE_ALL', 'PRODUCT.MODERATE', 'SELLER_APPLICATION.REVIEW', 'SELLER.VERIFY', 'PAYABLE.HOLD'].includes(p),
  workspace: 'operations',
  sellerReady: false,
};

const adminSession: SessionState = {
  signed: true,
  me: {
    id: 'admin-1',
    email: 'admin@nexus.vn',
    full_name: 'Phạm Hoàng Nam',
    phone: '0904445566',
    delivery_address: null,
    status: 'ACTIVE',
    version: 1,
    role: 'ADMIN',
    seller_approved: null,
    permissions: ['USER.LIST', 'ROLE.LIST', 'ORDER.VIEW_ALL', 'REFUND.APPROVE', 'PAYOUT.APPROVE', 'AUCTION.SUSPEND', 'AUDIT_LOG.VIEW', 'SELLER_APPLICATION.REVIEW', 'PRODUCT.MODERATE', 'EVENT_LOG.VIEW'],
  },
  pending: false,
  error: null,
  can: (p: string) =>
    ['USER.LIST', 'ROLE.LIST', 'ORDER.VIEW_ALL', 'REFUND.APPROVE', 'PAYOUT.APPROVE', 'AUCTION.SUSPEND', 'AUDIT_LOG.VIEW', 'SELLER_APPLICATION.REVIEW', 'PRODUCT.MODERATE', 'EVENT_LOG.VIEW'].includes(p),
  workspace: 'admin',
  sellerReady: false,
};

function wrap(node: React.ReactNode, session: SessionState = buyerSession) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <SessionContext.Provider value={session}>{node}</SessionContext.Provider>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  window.location.hash = '';
});

describe('Floating Glass Dock, Auto-Collapse & Unified Ambient Background', () => {
  it('places Tổng quan first across all 4 actors and sets default dashboard routes', () => {
    expect(homeFor('BUYER', null)).toBe('dashboard');
    expect(homeFor('SELLER', true)).toBe('seller/dashboard');
    expect(homeFor('SUPPORT', null)).toBe('operations/dashboard');
    expect(homeFor('ADMIN', null)).toBe('admin/dashboard');

    expect(NAV.buyer.groups[0].items[0].to).toBe('dashboard');
    expect(NAV.seller.groups[0].items[0].to).toBe('seller/dashboard');
    expect(NAV.operations.groups[0].items[0].to).toBe('operations/dashboard');
    expect(NAV.admin.groups[0].items[0].to).toBe('admin/dashboard');

    expect(NAV.buyer.groups.map((g) => g.title)).toEqual([
      'Tổng quan',
      'Mua sắm & Đơn hàng',
      'Đấu giá & Tài chính',
      'Tài khoản & Tiện ích',
    ]);
  });

  it('auto-collapses Floating Dock immediately upon clicking a link until mouse leaves and re-enters', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((q: string) => ({
      matches: q.includes('1024px'),
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })));
    vi.stubGlobal('fetch', vi.fn(async () => json([])));
    window.location.hash = '#/dashboard';

    wrap(
      <WorkspaceShell workspace="buyer">
        <div>Nội dung chính</div>
      </WorkspaceShell>,
    );

    const header = document.querySelector('header')!;
    expect(within(header).getByText('NEXUS')).toBeInTheDocument();

    const aside = document.getElementById('workspace-drawer')!;
    expect(aside.className).toContain('w-[64px]');

    // Hover expands to 280px translucent frosted glass
    fireEvent.mouseEnter(aside);
    expect(aside.className).toContain('w-[280px]');
    expect(aside.style.backgroundColor).toBe('rgba(14, 19, 16, 0.68)');

    const shopAccordion = screen.getByRole('button', { name: /Mua sắm & Đơn hàng/i });
    fireEvent.click(shopAccordion);
    const ordersLink = screen.getByRole('link', { name: 'Đơn hàng của tôi' });

    // Clicking any menu item immediately collapses Dock back to 64px
    fireEvent.click(ordersLink);
    expect(aside.className).toContain('w-[64px]');

    // Hovering while mouse hasn't left yet stays collapsed
    fireEvent.mouseEnter(aside);
    expect(aside.className).toContain('w-[64px]');

    // Leaving then re-entering opens Dock again
    fireEvent.mouseLeave(aside);
    fireEvent.mouseEnter(aside);
    expect(aside.className).toContain('w-[280px]');
  });

  it('applies AmbientBackground and Deep Forest base consistently for Support and Admin workspaces', () => {
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((q: string) => ({
      matches: q.includes('1024px'),
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })));
    vi.stubGlobal('fetch', vi.fn(async () => json([])));

    const { container: opsDom } = wrap(
      <WorkspaceShell workspace="operations">
        <div>Support</div>
      </WorkspaceShell>,
      supportSession,
    );
    expect(opsDom.firstElementChild?.className).toContain('bg-[#0B0F0D]');
    expect(opsDom.querySelector('[aria-hidden="true"]')?.innerHTML).toContain('nexus-ambient-bg.jpg');

    const { container: adminDom } = wrap(
      <WorkspaceShell workspace="admin">
        <div>Admin</div>
      </WorkspaceShell>,
      adminSession,
    );
    expect(adminDom.firstElementChild?.className).toContain('bg-[#0B0F0D]');
    expect(adminDom.querySelector('[aria-hidden="true"]')?.innerHTML).toContain('nexus-ambient-bg.jpg');
  });
});

describe('Buyer Bento Dashboard & Real DB Data Mapping', () => {
  it('renders header, all 6 Bento cards, real metrics, watchlist switcher, and period filter', async () => {
    const nowIso = new Date().toISOString();
    const soonIso = new Date(Date.now() + 3_600_000).toISOString();
    const pastStartIso = new Date(Date.now() - 7_200_000).toISOString();

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/wallet/ledger')) {
          return json([
            { id: 'l1', entry_type: 'DEBIT', source: 'ORDER_PAYMENT', amount: '2500000', balance_after: '5000000', reference: null, topup_id: null, payment_id: null, refund_id: null, order_id: 'o1', order_number: 'NX-001', created_at: nowIso },
          ]);
        }
        if (url.includes('/wallet')) {
          return json({ id: 'w1', currency: 'VND', balance: '5000000', min_topup: '10000', max_topup: '50000000', provider_mode: 'SANDBOX', demo: true, notice: '', min_withdraw: '50000', daily_withdraw_limit: '10000000', withdrawing: '0' });
        }
        if (url.includes('/orders')) {
          return json([
            { id: 'o1', order_number: 'NX-1001', buyer_id: 'buyer-1', seller_id: 's1', seller_name_snapshot: 'Shop A', source: 'AUCTION', auction_id: 'a-won', status: 'AWAITING_PAYMENT', payment_review_status: 'NONE', total_amount: '2500000', shipping_fee: '30000', created_at: nowIso, payment_due_at: soonIso, paid_at: null, completed_at: null, recipient_name: 'Quân', first_title: 'Đồng hồ cổ', first_image: '/assets/stitch/camera.webp', first_sku: 'WAT-01', item_count: '1', delivery_status: null, shipment_request_status: null, tracking_code: null, payment_status: null },
            { id: 'o2', order_number: 'NX-1002', buyer_id: 'buyer-1', seller_id: 's1', seller_name_snapshot: 'Shop A', source: 'FIXED_PRICE', auction_id: null, status: 'IN_DELIVERY', payment_review_status: 'NONE', total_amount: '1500000', shipping_fee: '30000', created_at: nowIso, payment_due_at: soonIso, paid_at: nowIso, completed_at: null, recipient_name: 'Quân', first_title: 'Bình gốm', first_image: '/assets/stitch/bowl.webp', first_sku: 'CER-02', item_count: '1', delivery_status: 'IN_TRANSIT', shipment_request_status: 'SUCCEEDED', tracking_code: 'GHN1', payment_status: 'SUCCEEDED' },
          ]);
        }
        if (url.includes('/me/reputation')) {
          return json({ user_id: 'buyer-1', score: 98, max_score: 100, penalty_points: 10, entries: [], suspension: null, suspensions: [], server_time: nowIso });
        }
        if (url.includes('/me/auction-watch')) {
          return json([
            { id: 'a-lead', title: 'Máy ảnh Leica M3', status: 'ACTIVE', starts_at: pastStartIso, ends_at: soonIso, remind: true },
            { id: 'a-outbid', title: 'Ấm tử sa cổ', status: 'ACTIVE', starts_at: pastStartIso, ends_at: soonIso, remind: false },
          ]);
        }
        if (url.includes('/auctions/a-lead')) {
          return json({
            id: 'a-lead', product_id: 'p1', status: 'ACTIVE', starting_price: '3000000', bid_increment: '200000', starts_at: pastStartIso, ends_at: soonIso, highest_bid_id: 'b2', winning_bid_id: null,
            product_title_snapshot: 'Máy ảnh Leica M3', image_ref_snapshot: '/assets/stitch/camera.webp', shipping_fee_snapshot: '30000', settled_at: null, winner_payment_due_at: null, seller_id: 's1', seller_name: 'Shop',
            highest_amount: '3600000', bid_count: '2', bidder_count: '2', sku_snapshot: 'CAM-01', condition_snapshot: 'USED', product_description_snapshot: '', created_at: pastStartIso, event_id: null,
            buy_now_price: null, reserve_price: null, reserve_status: 'NONE', buy_now_available: false, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null,
            bids: [{ sequence_number: 2, amount: '3600000', accepted_at: nowIso, bidder_label: 'Bạn', mine: true }],
            extensions: [], server_time: nowIso,
          });
        }
        if (url.includes('/auctions/a-outbid')) {
          return json({
            id: 'a-outbid', product_id: 'p2', status: 'ACTIVE', starting_price: '1000000', bid_increment: '100000', starts_at: pastStartIso, ends_at: soonIso, highest_bid_id: 'b3', winning_bid_id: null,
            product_title_snapshot: 'Ấm tử sa cổ', image_ref_snapshot: '/assets/stitch/bowl.webp', shipping_fee_snapshot: '30000', settled_at: null, winner_payment_due_at: null, seller_id: 's1', seller_name: 'Shop',
            highest_amount: '1800000', bid_count: '2', bidder_count: '2', sku_snapshot: 'TEA-02', condition_snapshot: 'USED', product_description_snapshot: '', created_at: pastStartIso, event_id: null,
            buy_now_price: null, reserve_price: null, reserve_status: 'NONE', buy_now_available: false, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null,
            bids: [
              { sequence_number: 2, amount: '1800000', accepted_at: nowIso, bidder_label: 'Người tham gia abcdef', mine: false },
              { sequence_number: 1, amount: '1600000', accepted_at: nowIso, bidder_label: 'Bạn', mine: true },
            ],
            extensions: [], server_time: nowIso,
          });
        }
        if (url.includes('/auctions')) {
          return json([
            {
              id: 'a-lead', product_id: 'p1', status: 'ACTIVE', starting_price: '3000000', bid_increment: '200000', starts_at: pastStartIso, ends_at: soonIso, highest_bid_id: 'b2', winning_bid_id: null,
              product_title_snapshot: 'Máy ảnh Leica M3', image_ref_snapshot: '/assets/stitch/camera.webp', shipping_fee_snapshot: '30000', settled_at: null, winner_payment_due_at: null, seller_id: 's1', seller_name: 'Shop',
              highest_amount: '3600000', bid_count: '2', bidder_count: '2', sku_snapshot: 'CAM-01', condition_snapshot: 'USED', product_description_snapshot: '', created_at: pastStartIso, event_id: null,
              buy_now_price: null, reserve_price: null, reserve_status: 'NONE', buy_now_available: false, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null,
            },
            {
              id: 'a-outbid', product_id: 'p2', status: 'ACTIVE', starting_price: '1000000', bid_increment: '100000', starts_at: pastStartIso, ends_at: soonIso, highest_bid_id: 'b3', winning_bid_id: null,
              product_title_snapshot: 'Ấm tử sa cổ', image_ref_snapshot: '/assets/stitch/bowl.webp', shipping_fee_snapshot: '30000', settled_at: null, winner_payment_due_at: null, seller_id: 's1', seller_name: 'Shop',
              highest_amount: '1800000', bid_count: '2', bidder_count: '2', sku_snapshot: 'TEA-02', condition_snapshot: 'USED', product_description_snapshot: '', created_at: pastStartIso, event_id: null,
              buy_now_price: null, reserve_price: null, reserve_status: 'NONE', buy_now_available: false, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null,
            },
          ]);
        }
        return json([]);
      }),
    );

    wrap(<BuyerDashboardPage />);

    const buyerHeading = screen.getByRole('heading', { level: 1, name: 'SỔ BỘ TỔNG QUAN' });
    expect(buyerHeading).toBeInTheDocument();
    expect(buyerHeading.className).toContain('nx-page-title');
    await waitFor(() => expect(screen.getByTestId('bento-reputation')).toHaveTextContent('98/100'));
    await waitFor(() => expect(screen.getByTestId('bento-winrate')).toHaveTextContent('33%'));
    expect(screen.getByTestId('bento-bids')).toHaveTextContent('2 lượt');
    expect(screen.getByTestId('bento-order-flow')).toHaveTextContent('2 đơn đang xử lý');

    const watchlist = screen.getByTestId('bento-watchlist');
    await waitFor(() => expect(watchlist).toHaveTextContent('Đang dẫn đầu'));
    fireEvent.click(within(watchlist).getByRole('tab', { name: 'Ấm tử sa cổ' }));
    await waitFor(() => expect(watchlist).toHaveTextContent('Bị vượt giá'));

    const periodBtn = screen.getByRole('button', { name: /Lọc kỳ giao dịch/i });
    fireEvent.click(periodBtn);
    expect(periodBtn).toHaveTextContent('30 ngày qua');
  });
});

describe('Seller, Support & Admin Bento Dashboards (Real API Data)', () => {
  it('renders Seller Bento Dashboard with real revenue, auctions, inventory, program, and spotlight', async () => {
    const nowIso = new Date().toISOString();
    const soonIso = new Date(Date.now() + 3_600_000).toISOString();

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/seller/funds')) {
          return json({ funds: { currency: 'VND', pending: '1000000', held: '0', available: '4500000', withdrawing: '0', withdrawn: '0', demo: true, as_of: nowIso }, ledger: [] });
        }
        if (url.includes('/seller/reports/sales')) {
          return json({ currency: 'VND', timezone: 'Asia/Ho_Chi_Minh', from: '', to: '', totals: { orders: 2, items_sold: 2, gross: '6000000', fees: '480000', refunds: '0', net: '5520000', released: '4500000' }, balances: { currency: 'VND', pending: '1000000', held: '0', available: '4500000', withdrawing: '0', withdrawn: '0', demo: true, as_of: nowIso }, page: 0, size: 10, total_rows: 0, rows: [], as_of: nowIso });
        }
        if (url.includes('/seller/auctions')) {
          return json([
            { id: 'sa1', product_id: 'p1', status: 'ACTIVE', starting_price: '2000000', bid_increment: '100000', starts_at: nowIso, ends_at: soonIso, highest_bid_id: 'b1', winning_bid_id: null, product_title_snapshot: 'Đồng hồ cổ Omega', image_ref_snapshot: '/assets/stitch/camera.webp', shipping_fee_snapshot: '30000', settled_at: null, winner_payment_due_at: null, seller_id: 'seller-1', seller_name: 'Ngọc', highest_amount: '3200000', bid_count: '4', bidder_count: '2', sku_snapshot: 'OMG-01', condition_snapshot: 'USED', product_description_snapshot: '', created_at: nowIso, event_id: null, buy_now_price: null, reserve_price: null, reserve_status: 'NONE', buy_now_available: false, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null, order_id: null },
          ]);
        }
        if (url.includes('/seller/program')) {
          return json({ limits: { level: 2, level_name: 'Cấp 2 · Tin cậy', verification_status: 'VERIFIED', lot_cap: '50000000', day_cap: '100000000', withdraw_day_cap: '50000000', extra_hold_days: 0, level_slot_cap: 5, slots: 5, auction_fee_bps: 800, auction_min_fee: '5000', max_auto_relist: 1, package_code: 'VIP', package_expires_at: soonIso }, progress: { completed_orders: 12, complaints: 0, complaint_rate: 0, days_since_first_sale: 20, verified: true, enhanced: false, level_override: null, next_level: 3, next_level_needs: [] }, offers: [] });
        }
        if (url.includes('/seller/inventory')) {
          return json([{ id: 'p1', sku_code: 'OMG-01', title: 'Đồng hồ cổ Omega', on_hand_quantity: 5, reserved_quantity: 1, available_quantity: 4, version: 1 }]);
        }
        if (url.includes('/orders')) {
          return json([
            { id: 'so1', order_number: 'NX-2001', buyer_id: 'b1', seller_id: 'seller-1', seller_name_snapshot: 'Ngọc', source: 'FIXED_PRICE', auction_id: null, status: 'PAID', payment_review_status: 'NONE', total_amount: '1500000', shipping_fee: '30000', created_at: nowIso, payment_due_at: soonIso, paid_at: nowIso, completed_at: null, recipient_name: 'An', first_title: 'Tượng đồng', first_image: '/assets/stitch/bowl.webp', first_sku: 'BRZ-01', item_count: '1', delivery_status: null, shipment_request_status: null, tracking_code: null, payment_status: 'SUCCEEDED' },
          ]);
        }
        return json([]);
      }),
    );

    wrap(<SellerDashboardPage />, sellerSession);

    const sellerHeading = screen.getByRole('heading', { level: 1, name: 'SỔ BỘ KINH DOANH' });
    expect(sellerHeading).toBeInTheDocument();
    expect(sellerHeading.className).toContain('nx-page-title');
    await waitFor(() => expect(screen.getByTestId('bento-seller-revenue')).toHaveTextContent('5.520.000'));
    expect(screen.getByTestId('bento-seller-activity')).toHaveTextContent('4 lượt giá');
    expect(screen.getByTestId('bento-seller-program')).toHaveTextContent('Gói VIP');
    expect(screen.getByTestId('bento-seller-flow')).toHaveTextContent('1 việc cần theo dõi');
    expect(screen.getByTestId('bento-spotlight')).toHaveTextContent('Đồng hồ cổ Omega');
  });

  it('renders Support Bento Dashboard with real reconciliation, cases, SLA, and priority spotlight', async () => {
    const nowIso = new Date().toISOString();
    const soonIso = new Date(Date.now() + 1_800_000).toISOString();

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/operations/reconciliation')) {
          return json({ rows: [{ kind: 'payment', reason: 'PAYMENT_REVIEW', order_id: 'o1', order_number: 'NX-3001', case_id: null, provider: 'VNPAY', since: nowIso, due_at: soonIso, last_synced_at: nowIso }], has_more: false });
        }
        if (url.includes('/operations/cases?state=OPEN')) {
          return json([{ id: 'c1', order_id: 'o2', order_number: 'NX-3002', case_type: 'COMPLAINT', status: 'OPEN', summary: 'Vỡ hộp ngoài khi vận chuyển', opened_at: nowIso, due_at: soonIso, overdue: true, assigned: false, mine: false, decision: null, return_status: null }]);
        }
        if (url.includes('/operations/conversations')) {
          return json([{ id: 'ch1', kind: 'SUPPORT', subject: 'Cần hỗ trợ đơn', status: 'OPEN', order_id: null, order_number: null, with: 'Buyer A', last_message: 'Xin chào', last_message_at: nowIso, unread: 2, assigned: false, mine: false }]);
        }
        return json([]);
      }),
    );

    wrap(<SupportDashboardPage />, supportSession);

    const supportHeading = screen.getByRole('heading', { level: 1, name: 'SỔ BỘ ĐIỀU PHỐI' });
    expect(supportHeading).toBeInTheDocument();
    expect(supportHeading.className).toContain('nx-page-title');
    await waitFor(() => expect(screen.getByTestId('bento-ops-reconcile')).toHaveTextContent('1 mục'));
    expect(screen.getByTestId('bento-ops-cases')).toHaveTextContent('1 hồ sơ mở');
    expect(screen.getByTestId('bento-ops-inbox')).toHaveTextContent('1 hội thoại');
    expect(screen.getByTestId('bento-ops-sla')).toHaveTextContent('1 việc quá hạn');
    expect(screen.getByTestId('bento-spotlight')).toHaveTextContent('NX-3002');
  });

  it('renders Admin Bento Dashboard with GMV, refunds, users, audit health, and approval spotlight', async () => {
    const nowIso = new Date().toISOString();

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/orders?view=operations')) {
          return json([
            { id: 'ao1', order_number: 'NX-4001', buyer_id: 'b1', seller_id: 's1', seller_name_snapshot: 'Shop A', source: 'AUCTION', auction_id: 'a1', status: 'COMPLETED', payment_review_status: 'NONE', total_amount: '8000000', shipping_fee: '30000', created_at: nowIso, payment_due_at: nowIso, paid_at: nowIso, completed_at: nowIso, recipient_name: 'Buyer', first_title: 'Bình cổ', first_image: null, first_sku: 'CER-99', item_count: '1', delivery_status: 'DELIVERED', shipment_request_status: 'SUCCEEDED', tracking_code: 'GHN', payment_status: 'SUCCEEDED' },
          ]);
        }
        if (url.includes('/operations/refunds')) {
          return json([{ id: 'r1', order_id: 'ao2', order_number: 'NX-4002', amount: '1200000', reason_code: 'COMPLAINT', status: 'REQUESTED', requested_at: nowIso, processed_at: null, failure_note: null, requested_by: 'sup', approved_by: null, case_id: 'c2', provider_mode: 'WALLET', buyer_name: 'Khách A' }]);
        }
        if (url.includes('/admin/payables')) {
          return json([{ id: 'p1', order_id: 'ao1', order_number: 'NX-4001', seller_id: 's1', seller_name: 'Shop A', goods_amount: '8000000', shipping_fee: '30000', fee_bps: 800, platform_fee: '640000', net_amount: '7360000', status: 'PENDING', eligible_at: nowIso, payout_reference: null, paid_out_at: null }]);
        }
        if (url.includes('/operations/users')) {
          return json([
            { id: 'u1', email: 'b@x.vn', full_name: 'Buyer', status: 'ACTIVE', role: 'BUYER', seller_approved: null },
            { id: 'u2', email: 's@x.vn', full_name: 'Seller', status: 'ACTIVE', role: 'SELLER', seller_approved: true },
          ]);
        }
        if (url.includes('/roles')) {
          return json([{ id: 'r1', code: 'ADMIN', name: 'Admin', description: null, is_active: true, permissions: [] }]);
        }
        if (url.includes('/operations/reconciliation')) {
          return json({ rows: [], has_more: false });
        }
        return json([]);
      }),
    );

    wrap(<AdminDashboardPage />, adminSession);

    const adminHeading = screen.getByRole('heading', { level: 1, name: 'SỔ BỘ QUẢN TRỊ' });
    expect(adminHeading).toBeInTheDocument();
    expect(adminHeading.className).toContain('nx-page-title');
    await waitFor(() => expect(screen.getByTestId('bento-admin-gmv')).toHaveTextContent('8.000.000'));
    expect(screen.getByTestId('bento-admin-refunds')).toHaveTextContent('1 chờ xử lý');
    expect(screen.getByTestId('bento-admin-users')).toHaveTextContent('2 người dùng');
    expect(screen.getByTestId('bento-spotlight')).toHaveTextContent('Hoàn tiền đơn #NX-4002');
  });
});

describe('UI Overlap Fixes (SupportWidget & OrderFilterBar)', () => {
  it('renders SupportWidget as a compact circular icon button matching sidebar aesthetics', () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ geminiEnabled: false })));
    wrap(<SupportWidget account="buyer-1" />);
    const btn = screen.getByRole('button', { name: 'Hỗ trợ' });
    expect(btn.className).toContain('h-12');
    expect(btn.className).toContain('w-12');
    expect(btn.className).toContain('rounded-full');
  });

  it('separates OrderFilterBar search input and filter tabs onto distinct rows without overlapping', () => {
    const { container } = render(
      <OrderFilterBar
        view="buy"
        filter="all"
        base="orders"
        text=""
        setText={vi.fn()}
        all={[]}
        review={0}
      />,
    );
    const bar = container.firstElementChild!;
    expect(bar.className).toContain('flex-col');
    const tab = screen.getByRole('tab', { name: /Tất cả đơn hàng/ });
    expect(tab.className).toContain('shrink-0');
    expect(tab.className).toContain('whitespace-nowrap');
    expect(screen.getByLabelText('Tìm kiếm đơn hàng')).toBeInTheDocument();
  });
});

describe('Bento Clickable Cards, stopPropagation & TruncatedText Tooltips', () => {
  it('truncates long identifiers like NEXUS_PAYMENT_SIMULATOR and reveals dark-glass tooltip on hover when overflowing', async () => {
    const nowIso = new Date().toISOString();
    const soonIso = new Date(Date.now() + 1_800_000).toISOString();

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/operations/reconciliation')) {
          return json({
            rows: [
              {
                kind: 'payment',
                reason: 'PAYMENT_PROVIDER_WEBHOOK_TIMEOUT_VERIFICATION_REQUIRED',
                order_id: 'o9',
                order_number: 'NX-9999',
                case_id: null,
                provider: 'NEXUS_PAYMENT_SIMULATOR',
                since: nowIso,
                due_at: soonIso,
                last_synced_at: nowIso,
              },
            ],
            has_more: false,
          });
        }
        return json([]);
      }),
    );

    wrap(<SupportDashboardPage />, supportSession);

    const spotlight = screen.getByTestId('bento-spotlight');
    await waitFor(() => expect(spotlight).toHaveTextContent('NEXUS_PAYMENT_SIMULATOR'));

    const providerEl = within(spotlight).getByText('NEXUS_PAYMENT_SIMULATOR');
    expect(providerEl.className).toContain('truncate');
    expect(providerEl.className).toContain('max-w-full');

    // Non-overflowing element stays clean without tooltip
    Object.defineProperty(providerEl, 'scrollWidth', { configurable: true, value: 120 });
    Object.defineProperty(providerEl, 'clientWidth', { configurable: true, value: 240 });
    fireEvent.mouseEnter(providerEl);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    // Overflowing text reveals floating backdrop-blur dark tooltip on hover and dismisses on leave
    Object.defineProperty(providerEl, 'scrollWidth', { configurable: true, value: 320 });
    Object.defineProperty(providerEl, 'clientWidth', { configurable: true, value: 160 });
    fireEvent.mouseEnter(providerEl);

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('NEXUS_PAYMENT_SIMULATOR');
    expect(tooltip.className).toContain('backdrop-blur-md');

    fireEvent.mouseLeave(providerEl);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('turns every Buyer Bento card clickable and isolates nested tabs, links, and ĐẶT GIÁ NGAY button clicks', async () => {
    const nowIso = new Date().toISOString();
    const soonIso = new Date(Date.now() + 3_600_000).toISOString();
    const laterIso = new Date(Date.now() + 7_200_000).toISOString();
    const pastStartIso = new Date(Date.now() - 7_200_000).toISOString();

    const a1Detail = {
      id: 'a1', product_id: 'p1', status: 'ACTIVE', starting_price: '2000000', bid_increment: '100000', starts_at: pastStartIso, ends_at: soonIso, highest_bid_id: null, winning_bid_id: null,
      product_title_snapshot: 'Bình cổ men lam', image_ref_snapshot: '/assets/stitch/bowl.webp', shipping_fee_snapshot: '30000', settled_at: null, winner_payment_due_at: null, seller_id: 's1', seller_name: 'Shop',
      highest_amount: '2200000', bid_count: '1', bidder_count: '1', sku_snapshot: 'CER-01', condition_snapshot: 'USED', product_description_snapshot: '', created_at: pastStartIso, event_id: null,
      buy_now_price: null, reserve_price: null, reserve_status: 'NONE', buy_now_available: false, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null,
      bids: [], extensions: [], server_time: nowIso,
    };
    const a2Detail = {
      id: 'a2', product_id: 'p2', status: 'ACTIVE', starting_price: '1000000', bid_increment: '100000', starts_at: pastStartIso, ends_at: laterIso, highest_bid_id: null, winning_bid_id: null,
      product_title_snapshot: 'Tranh sơn mài', image_ref_snapshot: '/assets/stitch/camera.webp', shipping_fee_snapshot: '30000', settled_at: null, winner_payment_due_at: null, seller_id: 's1', seller_name: 'Shop',
      highest_amount: '1500000', bid_count: '1', bidder_count: '1', sku_snapshot: 'ART-02', condition_snapshot: 'USED', product_description_snapshot: '', created_at: pastStartIso, event_id: null,
      buy_now_price: null, reserve_price: null, reserve_status: 'NONE', buy_now_available: false, bought_now: false, auto_relist_remaining: 0, relist_count: 0, relist_of: null,
      bids: [], extensions: [], server_time: nowIso,
    };

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/wallet/ledger')) return json([]);
        if (url.includes('/wallet')) {
          return json({ id: 'w1', currency: 'VND', balance: '5000000', min_topup: '10000', max_topup: '50000000', provider_mode: 'SANDBOX', demo: true, notice: '', min_withdraw: '50000', daily_withdraw_limit: '10000000', withdrawing: '0' });
        }
        if (url.includes('/me/reputation')) {
          return json({ user_id: 'buyer-1', score: 98, max_score: 100, penalty_points: 0, entries: [], suspension: null, suspensions: [], server_time: nowIso });
        }
        if (url.includes('/me/auction-watch')) {
          return json([
            { id: 'a1', title: 'Bình cổ men lam', status: 'ACTIVE', starts_at: pastStartIso, ends_at: soonIso, remind: true },
            { id: 'a2', title: 'Tranh sơn mài', status: 'ACTIVE', starts_at: pastStartIso, ends_at: laterIso, remind: false },
          ]);
        }
        if (url.includes('/auctions/a1')) return json(a1Detail);
        if (url.includes('/auctions/a2')) return json(a2Detail);
        if (url.includes('/auctions')) return json([a1Detail, a2Detail]);
        return json([]);
      }),
    );

    wrap(<BuyerDashboardPage />);
    const watchlist = screen.getByTestId('bento-watchlist');
    await waitFor(() => expect(watchlist).toHaveTextContent('Bình cổ men lam'));

    for (const id of ['bento-spending', 'bento-winrate', 'bento-bids', 'bento-reputation', 'bento-order-flow', 'bento-watchlist']) {
      expect(screen.getByTestId(id).className).toContain('cursor-pointer');
    }

    fireEvent.click(screen.getByTestId('bento-spending'));
    expect(window.location.hash).toBe('#/wallet');

    fireEvent.click(screen.getByTestId('bento-winrate'));
    expect(window.location.hash).toBe('#/auction-wins');

    fireEvent.click(screen.getByTestId('bento-bids'));
    expect(window.location.hash).toBe('#/auctions');

    fireEvent.click(screen.getByTestId('bento-reputation'));
    expect(window.location.hash).toBe('#/reputation');

    fireEvent.click(screen.getByTestId('bento-order-flow'));
    expect(window.location.hash).toBe('#/orders');

    // Nested tile stops propagation cleanly
    window.location.hash = '#/dashboard';
    const awaitingTile = within(screen.getByTestId('bento-order-flow')).getByRole('link', { name: /Chờ thanh toán/i });
    fireEvent.click(awaitingTile);
    expect(window.location.hash).toBe('#/dashboard');

    // Spotlight switcher tab stops propagation; ĐẶT GIÁ NGAY stops propagation; outer card navigates to auction-watch
    fireEvent.click(within(watchlist).getByRole('tab', { name: 'Tranh sơn mài' }));
    expect(window.location.hash).toBe('#/dashboard');
    await waitFor(() => expect(watchlist).toHaveTextContent('Tranh sơn mài'));

    fireEvent.click(within(watchlist).getByRole('button', { name: /Đặt giá ngay/i }));
    expect(window.location.hash).toBe('#/auctions/a2?amount=1600000');

    fireEvent.click(watchlist);
    expect(window.location.hash).toBe('#/auction-watch');
  });

  it('enables whole-card navigation and stopPropagation across Seller, Support, and Admin Dashboards', async () => {
    const nowIso = new Date().toISOString();
    const soonIso = new Date(Date.now() + 1_800_000).toISOString();

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/seller/funds')) {
          return json({ funds: { currency: 'VND', pending: '0', held: '0', available: '1000000', withdrawing: '0', withdrawn: '0', demo: true, as_of: nowIso }, ledger: [] });
        }
        if (url.includes('/seller/reports/sales')) {
          return json({ currency: 'VND', timezone: 'Asia/Ho_Chi_Minh', from: '', to: '', totals: { orders: 0, items_sold: 0, gross: '0', fees: '0', refunds: '0', net: '0', released: '0' }, balances: { currency: 'VND', pending: '0', held: '0', available: '1000000', withdrawing: '0', withdrawn: '0', demo: true, as_of: nowIso }, page: 0, size: 10, total_rows: 0, rows: [], as_of: nowIso });
        }
        if (url.includes('/seller/program')) {
          return json({ limits: { level: 1, level_name: 'Cấp 1', verification_status: 'UNVERIFIED', lot_cap: '10000000', day_cap: '20000000', withdraw_day_cap: '10000000', extra_hold_days: 0, level_slot_cap: 2, slots: 2, auction_fee_bps: 800, auction_min_fee: '5000', max_auto_relist: 0, package_code: 'NONE', package_expires_at: null }, progress: { completed_orders: 0, complaints: 0, complaint_rate: 0, days_since_first_sale: 0, verified: false, enhanced: false, level_override: null, next_level: 2, next_level_needs: [] }, offers: [] });
        }
        if (url.includes('/operations/reconciliation')) {
          return json({
            rows: [{ kind: 'payment', reason: 'PAYMENT_REVIEW', order_id: 'o1', order_number: 'NX-3001', case_id: null, provider: 'NEXUS_PAYMENT_SIMULATOR', since: nowIso, due_at: soonIso, last_synced_at: nowIso }],
            has_more: false,
          });
        }
        return json([]);
      }),
    );

    // Seller
    const { unmount: unmountSeller } = wrap(<SellerDashboardPage />, sellerSession);
    fireEvent.click(screen.getByTestId('bento-seller-revenue'));
    expect(window.location.hash).toBe('#/seller/funds');
    fireEvent.click(screen.getByTestId('bento-seller-auctions'));
    expect(window.location.hash).toBe('#/seller/auctions');
    fireEvent.click(screen.getByTestId('bento-seller-activity'));
    expect(window.location.hash).toBe('#/seller/inventory');
    fireEvent.click(screen.getByTestId('bento-seller-program'));
    expect(window.location.hash).toBe('#/seller/program');
    fireEvent.click(screen.getByTestId('bento-seller-flow'));
    expect(window.location.hash).toBe('#/seller/fulfillment');
    window.location.hash = '#/seller/dashboard';
    fireEvent.click(within(screen.getByTestId('bento-seller-flow')).getByRole('link', { name: /Đang giao/i }));
    expect(window.location.hash).toBe('#/seller/dashboard');
    unmountSeller();

    // Support
    const { unmount: unmountSupport } = wrap(<SupportDashboardPage />, supportSession);
    await waitFor(() => expect(screen.getByTestId('bento-spotlight')).toHaveTextContent('Mở hàng đợi đối soát'));

    fireEvent.click(screen.getByTestId('bento-ops-reconcile'));
    expect(window.location.hash).toBe('#/operations');
    fireEvent.click(screen.getByTestId('bento-ops-cases'));
    expect(window.location.hash).toBe('#/operations/cases');
    fireEvent.click(screen.getByTestId('bento-ops-inbox'));
    expect(window.location.hash).toBe('#/operations/conversations');
    fireEvent.click(screen.getByTestId('bento-ops-sla'));
    expect(window.location.hash).toBe('#/operations/cases');
    fireEvent.click(screen.getByTestId('bento-ops-flow'));
    expect(window.location.hash).toBe('#/operations/moderation');

    // Nested CTA "Mở hàng đợi đối soát" stops propagation cleanly so card does NOT overwrite with operations/cases
    window.location.hash = '#/operations/dashboard';
    const ctaLink = within(screen.getByTestId('bento-spotlight')).getByRole('link', { name: /Mở hàng đợi đối soát/i });
    fireEvent.click(ctaLink);
    expect(window.location.hash).toBe('#/operations/dashboard');

    fireEvent.keyDown(screen.getByTestId('bento-spotlight'), { key: 'Enter' });
    expect(window.location.hash).toBe('#/operations/cases');
    unmountSupport();

    // Admin
    wrap(<AdminDashboardPage />, adminSession);
    fireEvent.click(screen.getByTestId('bento-admin-gmv'));
    expect(window.location.hash).toBe('#/admin/payables');
    fireEvent.click(screen.getByTestId('bento-admin-refunds'));
    expect(window.location.hash).toBe('#/admin/refunds');
    fireEvent.click(screen.getByTestId('bento-admin-users'));
    expect(window.location.hash).toBe('#/admin/users');
    fireEvent.click(screen.getByTestId('bento-admin-audit'));
    expect(window.location.hash).toBe('#/admin/audit');
    fireEvent.click(screen.getByTestId('bento-admin-flow'));
    expect(window.location.hash).toBe('#/operations/orders');
    fireEvent.click(screen.getByTestId('bento-spotlight'));
    expect(window.location.hash).toBe('#/admin/refunds');
  });

  it('renders unified single-line Avatar + Name user pill (no role subtitle) on AppHeader and WorkspaceShell headers with tooltip', async () => {
    vi.stubGlobal('matchMedia', vi.fn().mockImplementation((q: string) => ({
      matches: q.includes('1024px'),
      media: q,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })));
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/wallet')) {
          return json({ id: 'w1', currency: 'VND', balance: '1000000', min_topup: '10000', max_topup: '50000000', provider_mode: 'SANDBOX', demo: true, notice: '', min_withdraw: '50000', daily_withdraw_limit: '10000000', withdrawing: '0' });
        }
        return json([]);
      }),
    );

    const longName = 'Công Tôn Thất Nguyễn Hoàng Minh Quân';
    const longAdminSession: SessionState = {
      ...adminSession,
      me: { ...adminSession.me!, full_name: longName },
    };

    // 1. Landing / Public Header
    const { unmount } = wrap(<AppHeader active="home" />, longAdminSession);
    const chip = screen.getByTestId('navbar-user-chip');
    expect(chip).toHaveAttribute('href', '#/admin/dashboard');
    expect(chip).not.toHaveTextContent(/Quản trị/i);
    const avatar = chip.querySelector('img');
    expect(avatar).toHaveAttribute('src', '/assets/stitch/avatar.svg');
    expect(avatar?.className).toContain('h-8');
    expect(avatar?.className).toContain('w-8');
    expect(avatar?.className).toContain('rounded-full');

    const nameEl = within(chip).getByText(longName);
    expect(nameEl.className).toContain('truncate');
    expect(nameEl.parentElement?.className).toContain('max-w-[140px]');

    Object.defineProperty(nameEl, 'scrollWidth', { configurable: true, value: 260 });
    Object.defineProperty(nameEl, 'clientWidth', { configurable: true, value: 140 });
    fireEvent.mouseEnter(nameEl);
    expect(screen.getByRole('tooltip')).toHaveTextContent(longName);
    fireEvent.mouseLeave(nameEl);
    unmount();

    // 2. Dashboard Workspace Top Header
    wrap(
      <WorkspaceShell workspace="admin">
        <div>Nội dung quản trị</div>
      </WorkspaceShell>,
      longAdminSession,
    );
    const wsChip = screen.getByTestId('navbar-user-chip');
    expect(wsChip).toHaveAttribute('href', '#/profile');
    expect(wsChip).not.toHaveTextContent(/Quản trị/i);
    expect(wsChip.firstElementChild?.tagName).toBe('IMG');
    expect(within(wsChip).getByText(longName).className).toContain('truncate');
  });
});
