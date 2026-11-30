import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CouponPanel } from './components/CouponPanel';
import { CheckoutOrderCard } from './components/CheckoutOrderCard';
import { couponValue } from './couponText';
import { quoteSignature } from './model';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const offer = (over = {}) => ({ code: 'GIAM10', title: 'Giảm 10%', kind: 'PERCENT', percent_bps: 1000, amount: null, max_discount: '8000', min_order: '50000', category_name: null, ends_at: '2026-12-31T00:00:00Z', personal: false, left: 1, ...over });
afterEach(() => vi.unstubAllGlobals());

function mount(initial: string[] = [], list: unknown[] = [offer(), offer({ code: 'SHIP15', title: 'Freeship', kind: 'FREESHIP', percent_bps: null, max_discount: '15000', min_order: '0' })]) {
  vi.stubGlobal('fetch', vi.fn(async () => json(list)));
  const changes: string[][] = [];
  let codes = initial;
  const view = () => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><CouponPanel codes={codes} setCodes={(next) => { codes = next; changes.push(next); rerender(view()); }} disabled={false} /></QueryClientProvider>;
  const { rerender } = render(view());
  return changes;
}

describe('coupon words and quote signature', () => {
  it('says what each kind of coupon gives', () => {
    expect(couponValue({ kind: 'PERCENT', percent_bps: 1000, amount: null, max_discount: '8000' })).toMatch(/Giảm 10%, tối đa/);
    expect(couponValue({ kind: 'AMOUNT', percent_bps: null, amount: '20000', max_discount: null })).toMatch(/Giảm 20\.000/);
    expect(couponValue({ kind: 'FREESHIP', percent_bps: null, amount: null, max_discount: null })).toBe('Miễn phí vận chuyển');
  });

  it('asks for a new quote when the coupons change', () => {
    expect(quoteSignature([], 'a', ['X'])).not.toBe(quoteSignature([], 'a', []));
  });
});

describe('coupon panel', () => {
  it('lists the coupons the buyer can use and applies one with a tap', async () => {
    const changes = mount();
    await waitFor(() => expect(screen.getByText('Giảm 10%')).toBeInTheDocument());
    fireEvent.click(screen.getAllByRole('button', { name: 'Dùng' })[0]);
    expect(changes).toEqual([['GIAM10']]);
  });

  it('applies a typed code in capitals and never twice', async () => {
    const changes = mount(['GIAM10']);
    fireEvent.change(screen.getByLabelText('Nhập mã giảm giá'), { target: { value: ' ship15 ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Áp dụng' }));
    await waitFor(() => expect(changes).toEqual([['GIAM10', 'SHIP15']]));
    fireEvent.change(screen.getByLabelText('Nhập mã giảm giá'), { target: { value: 'GIAM10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Áp dụng' }));
    expect(changes).toHaveLength(1);
  });

  it('lets a second coupon of the same kind replace the first and a coupon be removed', async () => {
    const changes = mount(['GIAM10'], [offer(), offer({ code: 'GIAM20', title: 'Giảm 20%', percent_bps: 2000 })]);
    await waitFor(() => expect(screen.getByText('Giảm 20%')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Dùng' }));
    expect(changes[0]).toEqual(['GIAM20']);
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ mã GIAM20' }));
    expect(changes[1]).toEqual([]);
  });

  it('replaces the platform shipping coupon with the shop shipping coupon without discarding a goods coupon', async () => {
    const platform = offer({ code: 'SHIPPLAT', title: 'Sàn hỗ trợ', kind: 'FREESHIP' });
    const shop = offer({ code: 'SHIPSHOP', title: 'Shop hỗ trợ', kind: 'FREESHIP', shop: true });
    const changes = mount(['GIAM10', 'SHIPPLAT'], [offer(), platform, shop]);
    await screen.findByText('Shop hỗ trợ', { exact: false });
    fireEvent.click(screen.getByRole('button', { name: 'Dùng' }));
    expect(changes[0]).toEqual(['GIAM10', 'SHIPSHOP']);
  });

  it('shows shop shipping separately from the shop goods discount in the quoted total', () => {
    render(<CheckoutOrderCard items={[]} sellerName="Cửa hàng Gốm" subtotal={120000n} validQuote={{
      quoteReference: 'q', expiresAt: '2026-12-31T00:00:00Z', totalAmount: '120000', shippingFee: '27000',
      pickup: {
        id: 'p', user_id: 'seller', label: 'Kho', contact_name: 'Cửa hàng Gốm', contact_phone: '0900000000', address_line: 'Điểm lấy hàng',
        is_default: true, is_active: true, created_at: '', updated_at: '', province_code: null, province_name: null, ward_code: null, ward_name: null, street_line: null,
      },
      mode: 'GHN', sellerDiscount: '12000', shippingDiscount: '15000',
      coupons: [{ code: 'GIAM12', kind: 'AMOUNT', funded_by: 'SELLER', amount: '12000' }, { code: 'SHIPSHOP', kind: 'FREESHIP', funded_by: 'SELLER', amount: '15000' }],
    }} />);
    expect(screen.getByTestId('shop-discount-line')).toHaveTextContent('GIAM12');
    expect(screen.getByTestId('shop-discount-line')).not.toHaveTextContent('SHIPSHOP');
    expect(screen.getByTestId('shipping-discount-line')).toHaveTextContent('Cửa hàng hỗ trợ vận chuyển SHIPSHOP');
  });
});
