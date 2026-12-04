import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { AdminCoupon } from './api';
import { CouponPanel } from './components/CouponPanel';
import { AdminCouponsPage, SellerCouponsPage } from './pages/AdminCouponsPage';

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
const wrap = (node: React.ReactNode) => <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{node}</QueryClientProvider>;
afterEach(() => vi.unstubAllGlobals());

const coupon = (over: Partial<AdminCoupon> = {}): AdminCoupon => ({
  id: 'c1', code: 'FAKESH-ABC12', title: 'Khuyến mãi cuối tháng', kind: 'AMOUNT', percent_bps: null, amount: '20000', max_discount: null, min_order: '0', category_id: null, category_name: null, user_id: null, grant_on: null, template: false,
  starts_at: '2026-11-19T17:00:00Z', ends_at: '2026-12-20T17:00:00Z', total_limit: null, per_user_limit: 1, used_count: 0, status: 'DRAFT', phase: 'DRAFT', new_buyer_only: false, public_text: 'Giảm 20.000 ₫ · đến 20/12/2026', product_id: null, product_title: null, ...over,
});
const preview = { public_text: 'Giảm 20.000 ₫ · đến 20/12/2026', samples: [{ cart: '100000', applies: true, discount: '20000', buyer_pays: '80000' }, { cart: '300000', applies: true, discount: '20000', buyer_pays: '280000' }], payer: 'Cửa hàng chịu', max_per_use: '20000', max_total_cost: '1000000', warnings: ['Chưa giới hạn tổng lượt dùng nên tổng chi phí không có trần.'] };

function stub(list: AdminCoupon[] = []) {
  const posts: { url: string; method: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    if (method !== 'GET') { const body = init?.body ? JSON.parse(String(init.body)) : {}; posts.push({ url: String(url), method, body }); return json(String(url).includes('/preview') ? preview : coupon({ status: body.draft ? 'DRAFT' : 'ACTIVE' })); }
    if (String(url).includes('/suggest-code')) return json({ code: 'FAKESH-ABC12' });
    if (String(url).includes('/categories')) return json([]);
    if (String(url).includes('/seller/products')) return json([{ id: 'prod-1', title: 'Máy ảnh Leica', sku_code: 'CAM-2611-0001' }]);
    return json(list);
  }));
  return posts;
}

const open = async () => { fireEvent.click(await screen.findByRole('button', { name: 'Tạo chiến dịch mới' })); return screen.findByTestId('coupon-editor'); };

describe('the coupon editor', () => {
  it('offers a made code, and the maker\'s own name is called internal', async () => {
    stub();
    render(wrap(<SellerCouponsPage />));
    await open();
    await waitFor(() => expect((screen.getByLabelText('Mã gợi ý') as HTMLInputElement).value).toBe('FAKESH-ABC12'));
    expect(screen.getByText(/Người mua không đọc tên này/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tên chiến dịch/)).toBeInTheDocument();
  });

  it('says at once that a negative amount is not allowed, and asks for no preview until the form is valid', async () => {
    const posts = stub();
    render(wrap(<SellerCouponsPage />));
    await open();
    fireEvent.change(screen.getByLabelText(/^Loại chiến dịch/), { target: { value: 'AMOUNT' } });
    fireEvent.change(screen.getByLabelText(/Số tiền giảm/), { target: { value: '-50000' } });
    expect(await screen.findByText(/Chỉ nhập số nguyên dương/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Số tiền giảm/)).toHaveValue('-50000');
    await new Promise((r) => setTimeout(r, 600));
    expect(posts.filter((p) => p.url.includes('/preview'))).toHaveLength(0);
  });

  it('shows the preview once valid, and saves a draft or publishes with the right request', async () => {
    const posts = stub();
    render(wrap(<SellerCouponsPage />));
    await open();
    await waitFor(() => expect((screen.getByLabelText('Mã gợi ý') as HTMLInputElement).value).toBe('FAKESH-ABC12'));
    fireEvent.change(screen.getByLabelText(/^Loại chiến dịch/), { target: { value: 'AMOUNT' } });
    fireEvent.change(screen.getByLabelText(/Tên chiến dịch/), { target: { value: 'Khuyến mãi cuối tháng' } });
    fireEvent.change(screen.getByLabelText(/Số tiền giảm/), { target: { value: '20.000' } });
    fireEvent.change(screen.getByLabelText(/Đơn tối thiểu/), { target: { value: '0' } });
    expect(await screen.findByTestId('preview-text')).toHaveTextContent('Giảm 20.000 ₫');
    expect(screen.getByTestId('preview-payer')).toHaveTextContent('Cửa hàng chịu');
    expect(screen.getByTestId('preview-total').textContent).toMatch(/1\.000\.000/);
    expect(screen.getByText(/không có trần/)).toBeInTheDocument();
    const previewCall = posts.find((p) => p.url.includes('/seller/coupons/preview'))!;
    expect(previewCall.body).toMatchObject({ title: 'Khuyến mãi cuối tháng', kind: 'AMOUNT', amount: '20000', code: 'FAKESH-ABC12' });

    fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp' }));
    await waitFor(() => expect(posts.some((p) => p.method === 'POST' && p.url.endsWith('/seller/coupons') && p.body.draft === true)).toBe(true));
  });

  it('publishes at once with draft false', async () => {
    const posts = stub();
    render(wrap(<SellerCouponsPage />));
    await open();
    await waitFor(() => expect((screen.getByLabelText('Mã gợi ý') as HTMLInputElement).value).toBe('FAKESH-ABC12'));
    fireEvent.change(screen.getByLabelText(/Tên chiến dịch/), { target: { value: 'Mã mới' } });
    fireEvent.change(screen.getByLabelText(/^Loại chiến dịch/), { target: { value: 'AMOUNT' } });
    fireEvent.change(screen.getByLabelText(/Số tiền giảm/), { target: { value: '20000' } });
    fireEvent.change(screen.getByLabelText(/Đơn tối thiểu/), { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Phát hành ngay' }));
    await waitFor(() => expect(posts.some((p) => p.url.endsWith('/seller/coupons') && p.body.draft === false)).toBe(true));
    // the editor closes at once, so the page itself must say it worked, and the message goes away when a new campaign is started
    expect(await screen.findByText('Đã tạo chiến dịch.')).toBeInTheDocument();
    expect(screen.queryByTestId('coupon-editor')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Tạo chiến dịch mới' }));
    expect(screen.queryByText('Đã tạo chiến dịch.')).toBeNull();
  });

  it('will not send an invalid form and points at the field', async () => {
    const posts = stub();
    render(wrap(<SellerCouponsPage />));
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Phát hành ngay' }));
    expect(await screen.findByText(/Sửa các ô đang báo lỗi/)).toBeInTheDocument();
    expect(screen.getAllByRole('alert').length).toBeGreaterThan(0);
    expect(posts.filter((p) => p.url.endsWith('/seller/coupons'))).toHaveLength(0);
  });
});

describe('what the form requires and how it names things', () => {
  it('marks the required fields with a star, including the minimum order, and has no ceiling field for a fixed amount', async () => {
    stub();
    render(wrap(<SellerCouponsPage />));
    const editor = await open();
    expect(screen.getByRole('heading', { name: 'Tạo chiến dịch giảm giá mới' })).toBeInTheDocument();
    for (const label of [/Tên chiến dịch/, /^Loại chiến dịch/, /Đơn tối thiểu/, /Ngày bắt đầu/, /Ngày kết thúc/, /Lượt tối đa mỗi người/]) expect(screen.getByLabelText(label).closest('label')?.textContent).toMatch(/\* ?\(bắt buộc\)|\*/);
    fireEvent.change(screen.getByLabelText(/^Loại chiến dịch/), { target: { value: 'PERCENT' } });
    expect(screen.getByLabelText(/Giảm tối đa mỗi đơn/).closest('label')?.textContent).toContain('*');
    fireEvent.change(screen.getByLabelText(/^Loại chiến dịch/), { target: { value: 'AMOUNT' } });
    expect(screen.queryByLabelText(/Giảm tối đa mỗi đơn/)).toBeNull();
    expect(editor.querySelectorAll('input[type="date"]')).toHaveLength(2);
    expect(editor.querySelector('input[type="datetime-local"]')).toBeNull();
  });

  it('refuses an empty minimum order but takes 0', async () => {
    const posts = stub();
    render(wrap(<SellerCouponsPage />));
    await open();
    await waitFor(() => expect((screen.getByLabelText('Mã gợi ý') as HTMLInputElement).value).toBe('FAKESH-ABC12'));
    fireEvent.change(screen.getByLabelText(/Tên chiến dịch/), { target: { value: 'Chiến dịch mới' } });
    fireEvent.change(screen.getByLabelText(/^Loại chiến dịch/), { target: { value: 'AMOUNT' } });
    fireEvent.change(screen.getByLabelText(/Số tiền giảm/), { target: { value: '20000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Phát hành ngay' }));
    expect(await screen.findByText(/Nhập đơn tối thiểu/)).toBeInTheDocument();
    expect(posts.filter((p) => p.url.endsWith('/seller/coupons'))).toHaveLength(0);
    fireEvent.change(screen.getByLabelText(/Đơn tối thiểu/), { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: 'Phát hành ngay' }));
    await waitFor(() => expect(posts.some((p) => p.url.endsWith('/seller/coupons') && p.body.minOrder === '0')).toBe(true));
  });

  it('lets a seller limit a campaign to one product of the shop, and sends it', async () => {
    const posts = stub();
    render(wrap(<SellerCouponsPage />));
    await open();
    await waitFor(() => expect((screen.getByLabelText('Mã gợi ý') as HTMLInputElement).value).toBe('FAKESH-ABC12'));
    const select = await screen.findByLabelText(/Áp dụng cho/);
    await waitFor(() => expect(within(select as HTMLElement).getByText(/Máy ảnh Leica/)).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/Tên chiến dịch/), { target: { value: 'Giảm máy ảnh' } });
    fireEvent.change(screen.getByLabelText(/^Loại chiến dịch/), { target: { value: 'AMOUNT' } });
    fireEvent.change(screen.getByLabelText(/Số tiền giảm/), { target: { value: '50000' } });
    fireEvent.change(screen.getByLabelText(/Đơn tối thiểu/), { target: { value: '0' } });
    fireEvent.change(select, { target: { value: 'prod-1' } });
    expect(screen.getByLabelText(/Chỉ cho danh mục/)).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Lưu nháp' }));
    await waitFor(() => expect(posts.some((p) => p.url.endsWith('/seller/coupons') && p.body.productId === 'prod-1')).toBe(true));
  });

  it('the platform page has no product choice', async () => {
    stub();
    render(wrap(<AdminCouponsPage />));
    await open();
    expect(screen.queryByLabelText(/Áp dụng cho/)).toBeNull();
  });
});

describe('the coupon list', () => {
  it('shows the days of a campaign (the end day inclusive), the product it is for, and the buttons that fit its calendar state', async () => {
    stub([
      coupon({ id: 'c4', code: 'SOON1', status: 'SCHEDULED', phase: 'SOON', product_id: 'prod-1', product_title: 'Máy ảnh Leica' }),
      coupon({ id: 'c5', code: 'DONE1', status: 'ENDED', phase: 'ENDED' }),
    ]);
    render(wrap(<SellerCouponsPage />));
    const list = await screen.findByTestId('coupon-list');
    const soon = list.querySelector('[data-coupon="SOON1"]') as HTMLElement, done = list.querySelector('[data-coupon="DONE1"]') as HTMLElement;
    expect(soon.textContent).toMatch(/Sắp diễn ra/);
    expect(soon.textContent).toMatch(/Sản phẩm: Máy ảnh Leica/);
    expect(soon.textContent).toMatch(/20\/11\/2026 → 20\/12\/2026/);
    expect(Array.from(soon.querySelectorAll('button')).map((b) => b.textContent)).toEqual(['Tạm ngưng']);
    expect(done.textContent).toMatch(/Đã kết thúc/);
    expect(done.querySelectorAll('button')).toHaveLength(0);
  });

  it('a draft can be edited, published or deleted; a published coupon can only be paused, and a paused one resumed', async () => {
    stub([coupon(), coupon({ id: 'c2', code: 'ACTIVE1', status: 'ACTIVE', phase: 'RUNNING' }), coupon({ id: 'c3', code: 'PAUSED1', status: 'INACTIVE', phase: 'OFF' })]);
    render(wrap(<SellerCouponsPage />));
    const list = await screen.findByTestId('coupon-list');
    const draft = list.querySelector('[data-coupon="FAKESH-ABC12"]') as HTMLElement, active = list.querySelector('[data-coupon="ACTIVE1"]') as HTMLElement, paused = list.querySelector('[data-coupon="PAUSED1"]') as HTMLElement;
    expect(draft.textContent).toMatch(/Bản nháp/);
    for (const name of ['Sửa', 'Phát hành', 'Xóa']) expect(draft.querySelector('button') && Array.from(draft.querySelectorAll('button')).some((b) => b.textContent === name)).toBe(true);
    expect(Array.from(active.querySelectorAll('button')).map((b) => b.textContent)).toEqual(['Tạm ngưng']);
    expect(Array.from(paused.querySelectorAll('button')).map((b) => b.textContent)).toEqual(['Tiếp tục']);
    expect(draft.querySelector('[data-testid="coupon-public-text"]')?.textContent).toMatch(/Giảm 20\.000/);
    expect(draft.textContent).toMatch(/Tên nội bộ: Khuyến mãi cuối tháng/);
  });

  it('opening a draft puts its terms in the form', async () => {
    stub([coupon()]);
    render(wrap(<SellerCouponsPage />));
    const list = await screen.findByTestId('coupon-list');
    fireEvent.click(Array.from(list.querySelectorAll('button')).find((b) => b.textContent === 'Sửa')!);
    const editor = await screen.findByTestId('coupon-editor');
    expect(editor.querySelector('input.uppercase')).toHaveValue('FAKESH-ABC12');
    expect(screen.getByLabelText(/Tên chiến dịch/)).toHaveValue('Khuyến mãi cuối tháng');
    expect(screen.getByLabelText(/Số tiền giảm/)).toHaveValue('20000');
    expect(screen.getByLabelText(/^Ngày bắt đầu/)).toHaveValue('2026-11-20');
    expect(screen.getByLabelText(/^Ngày kết thúc/)).toHaveValue('2026-12-20');
    expect(screen.getByLabelText(/Đơn tối thiểu/)).toHaveValue('0');
  });
});

describe('the checkout coupon panel', () => {
  it('lists a "new buyer" coupon the buyer no longer qualifies for, greyed out with the reason and no way to use it', async () => {
    const offers = [{ code: 'NEWB', title: 'tên nội bộ', public_text: 'Giảm 10.000 ₫ · chỉ khách mới của cửa hàng · đến 30/11/2026', kind: 'AMOUNT', percent_bps: null, amount: '10000', max_discount: null, min_order: '0', category_name: null, ends_at: '2026-11-30T00:00:00Z', personal: false, left: 1, shop: true, new_buyer_only: true, unavailable_reason: 'Chỉ dành cho khách mới của cửa hàng; tài khoản của bạn đã có đơn hàng.' }];
    vi.stubGlobal('fetch', vi.fn(async () => json(offers)));
    render(wrap(<CouponPanel codes={[]} setCodes={() => undefined} disabled={false} />));
    expect(await screen.findByText(/Giảm 10\.000 ₫ · chỉ khách mới/)).toBeInTheDocument();
    expect(screen.queryByText('tên nội bộ')).toBeNull();
    expect(screen.getByTestId('coupon-unavailable')).toHaveTextContent('đã có đơn hàng');
    expect(screen.getByRole('button', { name: 'Dùng' })).toBeDisabled();
    expect(screen.getByText('Khách mới')).toBeInTheDocument();
  });
});
