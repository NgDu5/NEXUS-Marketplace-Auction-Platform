import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionContext, type SessionState } from './hooks/useSession';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { UserAdminAside } from './components/UserAdminAside';
import { recentAuditActivity } from './model';
import type { AuditEntry } from '../operations/types';

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });

const entry = (over: Partial<AuditEntry>): AuditEntry => ({
  id: 'a-1',
  action: 'USER.ASSIGN_ROLE',
  actor_id: 'admin-1',
  actor_kind: 'USER',
  old_state: null,
  new_state: null,
  occurred_at: new Date().toISOString(),
  details: 'Đổi vai trò tài khoản',
  reason: null,
  product_id: null,
  order_id: null,
  payment_id: null,
  auction_id: null,
  shipment_id: null,
  actor_name: 'Quản trị viên',
  order_number: null,
  ...over,
});

const adminSession: SessionState = {
  signed: true,
  me: {
    id: 'admin-1',
    email: 'admin@nexus-demo.invalid',
    full_name: 'Quản trị viên',
    phone: '0900000000',
    delivery_address: null,
    status: 'ACTIVE',
    version: 1,
    role: 'ADMIN',
    seller_approved: null,
    permissions: ['USER.LIST', 'USER.ASSIGN_ROLE', 'ROLE.LIST', 'AUDIT_LOG.VIEW'],
  },
  pending: false,
  error: null,
  can: (permission: string) => ['USER.LIST', 'USER.ASSIGN_ROLE', 'ROLE.LIST', 'AUDIT_LOG.VIEW'].includes(permission),
  workspace: 'admin',
  sellerReady: false,
};

function wrap(node: React.ReactNode, session: SessionState = adminSession) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SessionContext.Provider value={session}>{node}</SessionContext.Provider>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('AdminUsersPage recent activity log', () => {
  it('caps recentAuditActivity to the 3 newest entries across all audit types', () => {
    const entries = [
      entry({ id: '1', action: 'ORDER.CREATED' }),
      entry({ id: '2', action: 'USER.ASSIGN_ROLE' }),
      entry({ id: '3', action: 'SHIPMENT.CARRIER_EVENT' }),
      entry({ id: '4', action: 'DEMO.SETUP' }),
    ];
    expect(recentAuditActivity(entries).map((item) => item.id)).toEqual(['1', '2', '3']);
  });

  it('renders full-width container, 3 most recent activities, and the "Xem toàn bộ nhật ký" button', () => {
    const entries = [
      entry({ id: '1', action: 'USER.ASSIGN_ROLE', details: 'Gán vai trò Hỗ trợ cho Người mua A', actor_name: 'Quản trị viên' }),
      entry({
        id: '2',
        action: 'SHIPMENT.CARRIER_EVENT',
        actor_kind: 'SYSTEM',
        actor_name: null,
        old_state: 'AWAITING_HANDOFF',
        new_state: 'DELIVERED',
        order_number: 'DEMO-RECEIPT-001',
        details: 'Ghi nhận bàn giao từ sự kiện vận chuyển đã xác minh',
      }),
      entry({ id: '3', action: 'DEMO.SETUP', details: 'Dữ liệu mẫu khởi tạo' }),
      entry({ id: '4', action: 'ORDER.COMPLETED', details: 'Không được hiển thị vì vượt quá 3 mục' }),
    ];

    render(<UserAdminAside canAudit={true} recent={entries} />);

    const card = screen.getByTestId('user-admin-recent-audit');
    expect(card.className).toContain('w-full');
    expect(card.parentElement?.className ?? '').not.toContain('xl:grid-cols-12');

    const listItems = within(card).getAllByRole('listitem');
    expect(listItems).toHaveLength(3);
    expect(card).toHaveTextContent('Gán vai trò cho tài khoản');
    expect(card).toHaveTextContent('Sự kiện vận chuyển');
    expect(card).toHaveTextContent('#DEMO-RECEIPT-001');
    expect(card).toHaveTextContent('Chờ bàn giao');
    expect(card).toHaveTextContent('Đã giao');
    expect(card).toHaveTextContent('Dữ liệu khởi tạo');
    expect(card).not.toHaveTextContent('Không được hiển thị');

    const fullLogLink = within(card).getByRole('link', { name: /Xem toàn bộ nhật ký/i });
    expect(fullLogLink).toHaveAttribute('href', '#/admin/audit');
  });

  it('shows permission notice without full-log link when AUDIT_LOG.VIEW is absent', () => {
    render(<UserAdminAside canAudit={false} recent={[]} />);
    expect(screen.getByText(/Cần quyền AUDIT_LOG\.VIEW/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Xem toàn bộ nhật ký/i })).toBeNull();
  });

  it('loads 3 recent audit entries on AdminUsersPage and refreshes audit log after role assignment', async () => {
    let roleChanged = false;
    let auditRequests = 0;

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('/roles')) {
          return json([
            { id: 'r-buyer', code: 'BUYER', name: 'Buyer', description: null, is_active: true, permissions: [] },
            { id: 'r-support', code: 'SUPPORT', name: 'Support', description: null, is_active: true, permissions: [] },
          ]);
        }
        if (url.includes('/operations/users')) {
          return json([
            { id: 'u-buyer', email: 'buyer-a@nexus-demo.invalid', full_name: 'Người mua A', status: 'ACTIVE', role: roleChanged ? 'SUPPORT' : 'BUYER', seller_approved: null },
          ]);
        }
        if (url.includes('/users/u-buyer/role') && init?.method === 'PUT') {
          roleChanged = true;
          return json({ id: 'u-buyer', role: 'SUPPORT' });
        }
        if (url.includes('/operations/audit')) {
          auditRequests += 1;
          return json([
            ...(roleChanged
              ? [entry({ id: 'new-role', action: 'USER.ASSIGN_ROLE', details: 'Target u-buyer role BUYER -> SUPPORT' })]
              : []),
            entry({ id: 'e-1', action: 'SHIPMENT.CARRIER_EVENT', actor_kind: 'SYSTEM', actor_name: null, details: 'Verified adapter event; exception reason may be recorded separately' }),
            entry({ id: 'e-2', action: 'DEMO.SETUP', details: 'Fake data only; payments and shipping SIMULATED, no real funds or carrier' }),
            entry({ id: 'e-3', action: 'PRODUCT.APPROVED', details: 'Approved' }),
          ]);
        }
        return json([]);
      }),
    );

    wrap(<AdminUsersPage />);

    const card = await screen.findByTestId('user-admin-recent-audit');
    await waitFor(() => expect(within(card).getAllByRole('listitem')).toHaveLength(3));
    expect(card).toHaveTextContent('Sự kiện vận chuyển đã xác minh từ đơn vị giao hàng');
    expect(card).toHaveTextContent('Dữ liệu mẫu khởi tạo; thanh toán và vận chuyển đang ở chế độ mô phỏng');
    expect(card).toHaveTextContent('Đã duyệt');
    expect(within(card).getByRole('link', { name: /Xem toàn bộ nhật ký/i })).toHaveAttribute('href', '#/admin/audit');

    fireEvent.click(screen.getByRole('button', { name: /Đổi vai trò/i }));
    fireEvent.change(screen.getByLabelText(/Vai trò của Người mua A/i), { target: { value: 'SUPPORT' } });
    fireEvent.click(screen.getByRole('button', { name: /Lưu vai trò/i }));

    await waitFor(() => expect(auditRequests).toBeGreaterThanOrEqual(2));
    await waitFor(() => expect(card).toHaveTextContent('Gán vai trò cho tài khoản'));
  });
});
