import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { OrderDetail } from '../orders/types';
import { OrderReviewPanel } from './components/OrderReviewPanel';
import type { OrderReviews } from './reviewsApi';

const order = { id: 'o1', seller_id: 's1', items: [
  { id: 'i1', product_id: 'p1', product_title_snapshot: 'Bình gốm' },
  { id: 'i2', product_id: 'p2', product_title_snapshot: 'Khay cổ' },
] } as OrderDetail;
const sent = '2026-11-17T02:00:00Z';
const reviewUntil = '2026-12-17T02:00:00Z';
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });

afterEach(() => vi.unstubAllGlobals());

describe('purchase reviews', () => {
  it('presents separate targets for the shop and the purchased products and submits the selected item', async () => {
    let value: OrderReviews = { can_review: true, review_until: reviewUntil, reviews: [] };
    const fetch = vi.fn(async (url: string, options: RequestInit) => {
      if (options.method === 'POST' && url.endsWith('/orders/o1/reviews?productId=p2')) {
        const { rating, comment } = JSON.parse(String(options.body));
        value = { ...value, reviews: [{
          product_id: 'p2', hidden: false, editable: true, reply_allowed: false,
          review: { id: 'r1', reviewer: 'A•••', rating, comment, created_at: sent, edited_at: null, seller_reply: null, seller_replied_at: null },
        }] };
      }
      return json(value);
    });
    vi.stubGlobal('fetch', fetch);
    render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <OrderReviewPanel order={order} buyer />
    </QueryClientProvider>);
    const item = await screen.findByRole('article', { name: 'Khay cổ' });
    fireEvent.click(within(item).getByRole('button', { name: 'Viết đánh giá' }));
    expect(within(item).getByRole('button', { name: 'Gửi đánh giá' })).toBeDisabled();
    fireEvent.click(within(item).getByRole('radio', { name: '4 sao' }));
    fireEvent.change(within(item).getByRole('textbox', { name: 'Nhận xét công khai (không bắt buộc)' }), { target: { value: 'Đóng gói cẩn thận.' } });
    fireEvent.click(within(item).getByRole('button', { name: 'Gửi đánh giá' }));
    expect(await within(item).findByText('Đóng gói cẩn thận.', { selector: 'p' })).toBeVisible();
    expect(within(item).getByRole('button', { name: 'Sửa đánh giá' })).toBeVisible();
    expect(within(screen.getByRole('article', { name: 'Cửa hàng' })).getByRole('button', { name: 'Viết đánh giá' })).toBeVisible();
    expect(within(screen.getByRole('article', { name: 'Bình gốm' })).getByRole('button', { name: 'Viết đánh giá' })).toBeVisible();
    const writes = fetch.mock.calls.filter(([, options]) => options.method === 'POST');
    expect(writes).toHaveLength(1);
    expect(writes[0][0]).toBe('/api/v1/orders/o1/reviews?productId=p2');
  });
});
