import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StaffPayoutHoldsPage } from './pages/StaffPages';

const order = { id: '7c0e1b2a-0000-4000-8000-000000000001', order_number: 'NX-AAAA1111-BBB', seller_name: 'Seller A', total_amount: '900000', status: 'COMPLETED', released: false, held: false };
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const wrap = () => render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><StaffPayoutHoldsPage /></QueryClientProvider>);
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); });

describe('holding the money of an order', () => {
  it('is done with the order code: the order is shown first and the hold goes to that order', async () => {
    const calls: { url: string; method: string }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, method: init?.method ?? 'GET' });
      if (url.includes('/payout-holds/order?number=')) return json(order);
      if (url.includes('/payout-hold') && init?.method === 'POST') return json({ id: 'h1' });
      return json([]);
    }));
    wrap();
    fireEvent.change(screen.getByLabelText('Mã đơn hàng'), { target: { value: 'nx-aaaa1111-bbb' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tìm đơn' }));
    expect(await screen.findByTestId('hold-target')).toHaveTextContent('Seller A');
    fireEvent.click(screen.getByRole('button', { name: /Giữ tiền đơn này/ }));
    fireEvent.change(screen.getByRole('textbox', { name: /Lý do|lý do/i }), { target: { value: 'Nghi hàng giả mạo' } });
    fireEvent.click(screen.getByRole('button', { name: 'Giữ tiền' }));
    await waitFor(() => expect(calls.some((c) => c.method === 'POST' && c.url.includes('/operations/orders/' + order.id + '/payout-hold'))).toBe(true));
  });
  it('says so when no order has that code, and offers nothing to hold', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => url.includes('/payout-holds/order?number=') ? new Response(JSON.stringify({ title: 'Not found', status: 404, code: 'NOT_FOUND' }), { status: 404, headers: { 'Content-Type': 'application/problem+json' } }) : json([])));
    wrap();
    fireEvent.change(screen.getByLabelText('Mã đơn hàng'), { target: { value: 'NX-AAAA' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tìm đơn' }));
    expect(await screen.findByText(/Không có đơn nào mang mã/)).toBeInTheDocument();
    expect(screen.queryByTestId('hold-target')).toBeNull();
  });
});

describe('holding the money of an order that cannot be held', () => {
  it('says why instead of offering the button', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => json(url.includes('/payout-holds/order?number=') ? { ...order, released: true } : [])));
    wrap();
    fireEvent.change(screen.getByLabelText('Mã đơn hàng'), { target: { value: order.order_number } });
    fireEvent.click(screen.getByRole('button', { name: 'Tìm đơn' }));
    expect(await screen.findByText(/đã giải ngân cho người bán/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Giữ tiền đơn này/ })).toBeNull();
  });
});
