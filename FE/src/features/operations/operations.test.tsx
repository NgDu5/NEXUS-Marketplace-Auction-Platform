import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OperationsPage } from './pages/OperationsPage';
import type { ReconciliationRow } from './types';

const beforeNow = new Date(Date.now() - 3_600_000).toISOString();
const common = { order_id: 'o1', order_number: 'NX-001', since: beforeNow, due_at: beforeNow, case_id: null, last_synced_at: null };

describe('hàng đợi đối soát', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows overdue work and uses server-side category, order search and pagination', async () => {
    const payment: ReconciliationRow = { ...common, kind: 'payment', reason: 'PAYMENT_REVIEW', provider: 'VNPAY' };
    const caseRow: ReconciliationRow = { ...common, kind: 'case', reason: 'COMPLAINT', case_id: 'case-1', provider: null };
    const request = vi.fn(async (url: string) => {
      const filter = new URL(url, 'http://local').searchParams;
      const isCase = filter.get('kind') === 'case';
      return new Response(JSON.stringify({
        rows: filter.get('page') === '1' ? [] : [isCase ? caseRow : payment],
        has_more: isCase && filter.get('page') === '0',
      }));
    });
    vi.stubGlobal('fetch', request);
    render(<QueryClientProvider client={new QueryClient()}><OperationsPage /></QueryClientProvider>);

    expect(await screen.findByText('VNPAY')).toBeInTheDocument();
    expect(screen.getByText('Quá hạn')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Xem đơn hàng' })).toHaveAttribute('href', '#/operations/orders/o1');
    fireEvent.click(screen.getByRole('button', { name: 'Hồ sơ quá hạn' }));
    const caseLink = await screen.findByRole('link', { name: 'Xem hồ sơ' });
    expect(caseLink).toHaveAttribute('href', '#/operations/cases?case=case-1');
    fireEvent.change(screen.getByRole('searchbox', { name: 'Mã đơn hàng' }), { target: { value: 'NX-001' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tìm đơn' }));
    await waitFor(() => expect(request.mock.calls.at(-1)?.[0]).toContain('kind=case&q=NX-001&page=0'));
    fireEvent.click(await screen.findByRole('button', { name: 'Trang sau' }));
    await waitFor(() => expect(request.mock.calls.at(-1)?.[0]).toContain('page=1'));
  });
});
