import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SalesReportPage } from './pages/SalesReportPage';
import { currentMonth, exportProblem, monthLabel, monthRange, shiftMonth } from './model';

vi.mock('./components/BalancesGrid', () => ({ BalancesGrid: () => null }));

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const report = (from: string, to: string) => ({ currency: 'VND', timezone: 'Asia/Ho_Chi_Minh', from, to, totals: { orders: 1, items_sold: 2, gross: '240000', fees: '12000', refunds: '0', net: '228000', released: '0', shipping_subsidy: '0' },
  balances: {}, page: 0, size: 10, total_rows: 1, as_of: '2026-11-22T00:00:00Z',
  rows: [{ order_id: 'o1', order_number: 'N1', order_status: 'PAID', paid_at: '2026-11-21T03:00:00Z', items: [{ product_id: 'p1', title: 'Bình gốm', sku: 'CER-2611-0001', quantity: 2, unit_price: '120000' }], item_count: 2, gross: '240000', fee: '12000', refund: '0', net: '228000', money_state: 'PENDING', released_at: null, shipping_subsidy: '0' }] });
const wrap = (node: React.ReactNode) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{node}</QueryClientProvider>;

beforeEach(() => { vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-11-22T03:00:00Z')); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('months and export periods', () => {
  it('works out the month, its first and last day, and the months around it, in Vietnam time', () => {
    expect(currentMonth(Date.parse('2026-11-30T20:00:00Z'))).toBe('2026-12');   // 03:00 on 1 December in Vietnam
    expect(monthRange('2026-11')).toEqual({ from: '2026-11-01', to: '2026-11-30' });
    expect(monthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
    expect(shiftMonth('2026-01', -1)).toBe('2025-12');
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(monthLabel('2026-03')).toBe('Tháng 3/2026');
  });
  it('says what is wrong with a period to export', () => {
    expect(exportProblem('', '2026-11-30')).toMatch(/Chọn cả/);
    expect(exportProblem('2026-11-30', '2026-11-01')).toMatch(/không được sau/);
    expect(exportProblem('2025-11-01', '2026-11-30')).toMatch(/366/);
    expect(exportProblem('2025-11-23', '2026-11-22')).toBeNull();
    expect(exportProblem('2026-11-22', '2026-11-22')).toBeNull();
  });
});

describe('the sales report page', () => {
  it('shows one month at a time, starting with this month, and moves between months', async () => {
    const urls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string) => { urls.push(String(url)); const m = /from=([\d-]+)&to=([\d-]+)|to=([\d-]+)&from=([\d-]+)/.exec(String(url)); return json(report(m?.[1] ?? '', m?.[2] ?? '')); }));
    render(wrap(<SalesReportPage />));
    expect(await screen.findByTestId('report-period')).toHaveTextContent('Tháng 11/2026: từ 01/11/2026 đến 30/11/2026');
    expect(urls.some((u) => u.includes('from=2026-11-01') && u.includes('to=2026-11-30'))).toBe(true);
    expect(screen.getByLabelText('Tháng')).toHaveValue('2026-11');
    fireEvent.click(screen.getByRole('button', { name: /Tháng trước/ }));
    await waitFor(() => expect(screen.getByTestId('report-period')).toHaveTextContent('Tháng 10/2026: từ 01/10/2026 đến 31/10/2026'));
    fireEvent.click(screen.getByRole('button', { name: 'Về tháng này' }));
    await waitFor(() => expect(screen.getByTestId('report-period')).toHaveTextContent('Tháng 11/2026'));
    expect(screen.queryByRole('button', { name: 'Về tháng này' })).toBeNull();
  });

  it('exports a period from day to day as a file, starting from the month on the screen', async () => {
    const calls: { url: string; auth?: string }[] = [];
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const create = vi.fn(() => 'blob:report'), revoke = vi.fn();
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke });
    sessionStorage.setItem('nexus.session', 'tok');
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url: String(url), auth: (init?.headers as Record<string, string> | undefined)?.Authorization });
      if (String(url).includes('/export')) return new Response('﻿"Mã đơn"\r\n', { status: 200, headers: { 'Content-Type': 'text/csv; charset=UTF-8', 'Content-Disposition': 'attachment; filename="bao-cao-ban-hang-2026-11-01_2026-11-30.csv"' } });
      return json(report('2026-11-01', '2026-11-30'));
    }));
    render(wrap(<SalesReportPage />));
    const box = await screen.findByTestId('report-export');
    expect(within(box).getByLabelText('Từ ngày')).toHaveValue('2026-11-01');
    expect(within(box).getByLabelText('Đến ngày')).toHaveValue('2026-11-30');
    fireEvent.change(within(box).getByLabelText('Từ ngày'), { target: { value: '2026-09-15' } });
    fireEvent.click(within(box).getByRole('button', { name: 'Tải báo cáo (CSV)' }));
    expect(await within(box).findByText(/Đã tải bao-cao-ban-hang-2026-11-01_2026-11-30.csv/)).toBeInTheDocument();
    const file = calls.find((c) => c.url.includes('/export'))!;
    expect(file.url).toBe('/api/v1/seller/reports/sales/export?from=2026-09-15&to=2026-11-30');
    expect(create).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    sessionStorage.clear();
  });

  it('will not export a reversed period or one longer than a year, and says why', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json(report('2026-11-01', '2026-11-30'))));
    render(wrap(<SalesReportPage />));
    const box = await screen.findByTestId('report-export');
    fireEvent.change(within(box).getByLabelText('Từ ngày'), { target: { value: '2025-01-01' } });
    expect(within(box).getByRole('alert')).toHaveTextContent('tối đa 366 ngày');
    expect(within(box).getByRole('button', { name: 'Tải báo cáo (CSV)' })).toBeDisabled();
    fireEvent.change(within(box).getByLabelText('Từ ngày'), { target: { value: '2026-11-10' } });
    fireEvent.change(within(box).getByLabelText('Đến ngày'), { target: { value: '2026-11-02' } });
    expect(within(box).getByRole('alert')).toHaveTextContent('không được sau');
  });
});
