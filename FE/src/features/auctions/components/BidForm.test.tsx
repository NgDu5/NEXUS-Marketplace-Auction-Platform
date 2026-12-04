import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { AuctionDetail } from '../types';
import { BidForm } from './BidForm';

const soon = () => new Date(Date.now() + 10 * 60_000).toISOString();
const auction = (highest: string | null, extra: Partial<AuctionDetail> = {}) => ({
  id: 'a1', status: 'ACTIVE', starting_price: '1000000', bid_increment: '100000', highest_amount: highest, shipping_fee_snapshot: '30000', ends_at: soon(), bids: [], ...extra,
}) as unknown as AuctionDetail;
const wrap = (node: ReactNode, client: QueryClient) => <QueryClientProvider client={client}>{node}</QueryClientProvider>;
const bidCalls = (f: ReturnType<typeof vi.fn>) => f.mock.calls.filter(([u]) => String(u).includes('/bids'));
afterEach(() => { vi.unstubAllGlobals(); sessionStorage.clear(); document.getElementById('root')?.remove(); });

describe('FE-04 bid input', () => {
  it('typed amount is not reset when polling brings a new leading price', () => {
    const client = new QueryClient();
    const r = render(wrap(<BidForm auction={auction('1000000')} />, client));
    const input = screen.getByTestId('bid-input') as HTMLInputElement;
    expect(input.value).toBe('1.100.000');
    fireEvent.change(input, { target: { value: '1500000' } });
    expect(input.value).toBe('1.500.000');
    r.rerender(wrap(<BidForm auction={auction('1200000')} />, client));
    expect((screen.getByTestId('bid-input') as HTMLInputElement).value).toBe('1.500.000');
  });

  it('when the minimum overtakes the typed amount it is kept, flagged and submit is blocked', () => {
    const client = new QueryClient();
    const r = render(wrap(<BidForm auction={auction('1000000')} />, client));
    fireEvent.change(screen.getByTestId('bid-input'), { target: { value: '1200000' } });
    r.rerender(wrap(<BidForm auction={auction('1500000')} />, client));
    expect((screen.getByTestId('bid-input') as HTMLInputElement).value).toBe('1.200.000');
    expect(screen.getByText(/Giá tối thiểu đã tăng lên/)).toBeVisible();
    expect(screen.getByRole('button', { name: /Xác nhận đặt giá/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Dùng mức tối thiểu mới' }));
    expect((screen.getByTestId('bid-input') as HTMLInputElement).value).toBe('1.600.000');
    expect(screen.getByRole('button', { name: /Xác nhận đặt giá/ })).toBeEnabled();
  });

  it('untouched input follows the server minimum', () => {
    const client = new QueryClient();
    const r = render(wrap(<BidForm auction={auction(null)} />, client));
    expect((screen.getByTestId('bid-input') as HTMLInputElement).value).toBe('1.000.000');
    r.rerender(wrap(<BidForm auction={auction('1000000')} />, client));
    expect((screen.getByTestId('bid-input') as HTMLInputElement).value).toBe('1.100.000');
  });

  it('quick increment buttons add full +1x, +2x, +5x step on top of next minimum from turn 1 onward', () => {
    const client = new QueryClient();
    const firstTurn = auction(null, { starting_price: '1000000', bid_increment: '50000' });
    const r = render(wrap(<BidForm auction={firstTurn} />, client));
    const input = screen.getByTestId('bid-input') as HTMLInputElement;
    expect(input.value).toBe('1.000.000');

    fireEvent.click(screen.getByRole('button', { name: '+50.000 ₫' }));
    expect(input.value).toBe('1.050.000');
    fireEvent.click(screen.getByRole('button', { name: '+100.000 ₫' }));
    expect(input.value).toBe('1.100.000');
    fireEvent.click(screen.getByRole('button', { name: '+250.000 ₫' }));
    expect(input.value).toBe('1.250.000');

    const secondTurn = auction('1000000', { starting_price: '1000000', bid_increment: '50000' });
    r.rerender(wrap(<BidForm auction={secondTurn} />, client));
    fireEvent.click(screen.getByRole('button', { name: '+50.000 ₫' }));
    expect((screen.getByTestId('bid-input') as HTMLInputElement).value).toBe('1.100.000');
    fireEvent.click(screen.getByRole('button', { name: '+100.000 ₫' }));
    expect((screen.getByTestId('bid-input') as HTMLInputElement).value).toBe('1.150.000');
    fireEvent.click(screen.getByRole('button', { name: '+250.000 ₫' }));
    expect((screen.getByTestId('bid-input') as HTMLInputElement).value).toBe('1.300.000');
  });
});

describe('R-04 mobile bid confirmation sheet', () => {
  it('opening the sheet sends nothing; Escape / close / backdrop cancel without a bid', async () => {
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
    const client = new QueryClient();
    render(wrap(<BidForm auction={auction('1000000')} compact />, client));
    fireEvent.change(screen.getByTestId('bid-input'), { target: { value: '1300000' } });
    fireEvent.click(screen.getByRole('button', { name: /Đặt giá 1\.300\.000/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Xác Nhận Đặt Giá' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByTestId('bid-sheet-value')).toHaveTextContent('1.300.000');
    expect(screen.getByTestId('bid-sheet-total')).toHaveTextContent('1.330.000');
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: /Đặt giá 1\.300\.000/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Hủy, đóng xác nhận' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: /Đặt giá 1\.300\.000/ }));
    fireEvent.click(await screen.findByTestId('bid-sheet-backdrop'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(bidCalls(fetch)).toHaveLength(0);
    expect((screen.getByTestId('bid-input') as HTMLInputElement).value).toBe('1.300.000');
  });

  it('amount is frozen while open; a competitor raise blocks confirm until the user re-picks', async () => {
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
    const client = new QueryClient();
    const r = render(wrap(<BidForm auction={auction('1000000')} compact />, client));
    fireEvent.click(screen.getByRole('button', { name: /Đặt giá 1\.100\.000/ }));
    await screen.findByRole('dialog');
    r.rerender(wrap(<BidForm auction={auction('1200000')} compact />, client));
    expect(screen.getByTestId('bid-sheet-value')).toHaveTextContent('1.100.000');
    expect(screen.getByTestId('bid-sheet-stale')).toHaveTextContent('1.300.000');
    expect(screen.getByTestId('bid-sheet-confirm')).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /Chọn mức mới 1\.300\.000/ }));
    expect(screen.getByTestId('bid-sheet-value')).toHaveTextContent('1.300.000');
    expect(screen.getByTestId('bid-sheet-confirm')).toBeEnabled();
    expect(bidCalls(fetch)).toHaveLength(0);
  });

  it('double-click sends exactly one bid; success closes the sheet', async () => {
    let resolve!: (r: Response) => void;
    const fetch = vi.fn((u: string) => (String(u).includes('/bids') ? new Promise<Response>((r) => { resolve = r; }) : Promise.resolve(new Response('{}'))));
    vi.stubGlobal('fetch', fetch);
    const client = new QueryClient();
    render(wrap(<BidForm auction={auction('1000000')} compact />, client));
    fireEvent.click(screen.getByRole('button', { name: /Đặt giá 1\.100\.000/ }));
    const confirm = await screen.findByTestId('bid-sheet-confirm');
    fireEvent.click(confirm); fireEvent.click(confirm); fireEvent.click(confirm);
    await waitFor(() => expect(bidCalls(fetch)).toHaveLength(1));
    expect(JSON.parse(bidCalls(fetch)[0][1].body)).toEqual({ amount: '1100000' });
    await act(async () => { resolve(new Response(JSON.stringify({ sequence_number: 7, amount: '1100000' }), { status: 200 })); });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByText(/Đã ghi nhận lượt #7/)).toBeVisible();
  });

  it('lost response keeps the sheet open and the retry reuses the same Idempotency-Key and payload', async () => {
    let lost = true;
    const fetch = vi.fn((u: string) => {
      if (!String(u).includes('/bids')) return Promise.resolve(new Response('[]'));
      if (lost) { lost = false; return Promise.reject(new TypeError('network')); }
      return Promise.resolve(new Response(JSON.stringify({ sequence_number: 3, amount: '1100000' }), { status: 200 }));
    });
    vi.stubGlobal('fetch', fetch);
    const client = new QueryClient();
    render(wrap(<BidForm auction={auction('1000000')} compact />, client));
    fireEvent.click(screen.getByRole('button', { name: /Đặt giá 1\.100\.000/ }));
    fireEvent.click(await screen.findByTestId('bid-sheet-confirm'));
    await screen.findByRole('alert');
    expect(screen.getByRole('dialog')).toBeVisible();
    expect(screen.getByTestId('bid-sheet-confirm')).toHaveTextContent('GỬI LẠI CÙNG LƯỢT ĐẶT');
    fireEvent.click(screen.getByTestId('bid-sheet-confirm'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    const [a, b] = bidCalls(fetch);
    expect(b[1].headers['Idempotency-Key']).toBe(a[1].headers['Idempotency-Key']);
    expect(b[1].body).toBe(a[1].body);
  });

  it('ended auction: sheet says so and confirm is disabled', async () => {
    vi.stubGlobal('fetch', vi.fn());
    const client = new QueryClient();
    const r = render(wrap(<BidForm auction={auction('1000000')} compact />, client));
    fireEvent.click(screen.getByRole('button', { name: /Đặt giá 1\.100\.000/ }));
    await screen.findByRole('dialog');
    r.rerender(wrap(<BidForm auction={auction('1000000', { status: 'WON', ends_at: new Date(Date.now() - 1000).toISOString() })} compact />, client));
    expect(screen.getByTestId('bid-sheet-ended')).toBeVisible();
    expect(screen.getByTestId('bid-sheet-confirm')).toBeDisabled();
  });
});
