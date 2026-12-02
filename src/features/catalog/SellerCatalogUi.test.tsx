import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionContext, type SessionState } from '../identity/hooks/useSession';
import { ProductEditorPage } from './pages/ProductEditorPage';
import { SellerProductsPage } from './pages/SellerProductsPage';
import { validateProduct } from './model';
import type { Category, Product } from './types';

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });

const sellerSession: SessionState = {
  signed: true,
  me: {
    id: 'seller-1',
    email: 'seller-a@nexus-demo.invalid',
    full_name: 'Người bán A',
    phone: '0900000001',
    delivery_address: null,
    status: 'ACTIVE',
    version: 1,
    role: 'SELLER',
    seller_approved: true,
    permissions: ['PRODUCT.CREATE', 'PRODUCT.UPDATE', 'SELLER.PROGRAM.VIEW'],
  },
  pending: false,
  error: null,
  can: (p: string) => ['PRODUCT.CREATE', 'PRODUCT.UPDATE', 'SELLER.PROGRAM.VIEW'].includes(p),
  workspace: 'seller',
  sellerReady: true,
};

const categories: Category[] = [
  {
    id: 'cat-ceramics',
    code: 'CERAMICS',
    name: 'Gốm nghệ thuật',
    attribute_schema: [
      { key: 'year', label: 'Năm sản xuất', type: 'number', required: true, options: [] },
      { key: 'freshness', label: 'Độ mới', type: 'select', required: true, options: ['Mới nguyên seal', 'Như mới (trên 95%)', 'Tốt (80–95%)', 'Đã qua sử dụng (dưới 80%)'] },
      { key: 'origin', label: 'Xuất xứ', type: 'text', required: true, options: [] },
      { key: 'papers', label: 'Giấy tờ kèm theo', type: 'select', required: true, options: ['Có giấy tờ kèm theo', 'Không có giấy tờ'] },
    ],
  },
];

const existingProduct: Product = {
  id: 'prod-1',
  seller_id: 'seller-1',
  category_id: 'cat-ceramics',
  sku_code: 'CER-2612-0001',
  title: 'Bình gốm mẫu',
  description: 'Mô tả chi tiết bình gốm mẫu',
  condition: 'NEW',
  price_amount: '1000000',
  main_image_ref: '/api/v1/media/img-1',
  fixed_sale_enabled: true,
  auction_enabled: false,
  status: 'ACTIVE',
  version: 6,
  available_quantity: 1,
  ever_stocked: true,
  category_name: 'Gốm nghệ thuật',
  seller_name: 'Người bán A',
  moderation_status: 'DRAFT',
  moderation_reason: null,
  sale_mode: 'FIXED_PRICE',
  attributes: { year: '2012', freshness: 'Mới nguyên seal', origin: 'Bát Tràng', papers: 'Không có giấy tờ' },
};

function wrap(node: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SessionContext.Provider value={sellerSession}>{node}</SessionContext.Provider>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  window.location.hash = '';
});

describe('Seller product editor and listing UI updates', () => {
  it('hides Độ mới, shows save-success popup with countdown, and allows returning immediately', async () => {
    expect(
      validateProduct(
        {
          title: 'Bình gốm',
          categoryId: 'cat-ceramics',
          description: 'Mô tả chi tiết bình gốm',
          estimatedValue: '2000000',
          'attr.year': '2012',
          'attr.origin': 'Bát Tràng',
          'attr.papers': 'Không có giấy tờ',
        },
        { auction: true, isNew: true, image: '/api/v1/media/a', documents: [], schema: categories[0].attribute_schema ?? [] },
      ),
    ).toEqual({});

    let savedBody: Record<string, unknown> | null = null;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('/categories')) return json(categories);
        if (url.includes('/seller/products/prod-1') && init?.method === 'PATCH') {
          savedBody = JSON.parse(String(init.body)) as Record<string, unknown>;
          return json({ ...existingProduct, version: 7 });
        }
        if (url.includes('/seller/products')) return json([existingProduct]);
        if (url.includes('/seller/program')) return json({ limits: null });
        return json({});
      }),
    );

    window.location.hash = '#/seller/products/prod-1/edit';
    wrap(<ProductEditorPage id="prod-1" />);

    const fields = await screen.findByTestId('category-fields');
    expect(within(fields).queryByLabelText(/Độ mới/i)).toBeNull();
    expect(within(fields).getByLabelText(/Năm sản xuất/i)).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('listing-agree'));
    fireEvent.click(screen.getByRole('button', { name: /Lưu thay đổi/i }));

    const dialog = await screen.findByTestId('save-success-dialog');
    expect(savedBody).not.toBeNull();
    expect(dialog).toHaveTextContent('Lưu thành công');
    expect(dialog).toHaveTextContent(/Tự động trở về Danh mục sản phẩm sau 5 giây/);
    expect(window.location.hash).toBe('#/seller/products/prod-1/edit');

    fireEvent.click(within(dialog).getByRole('button', { name: /Trở về ngay/i }));
    expect(window.location.hash).toBe('#/seller/products?saved=prod-1');
  });

  it('auto-redirects after countdown finishes and lets user cancel redirect cleanly', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('/categories')) return json(categories);
        if (url.includes('/seller/products/prod-1') && init?.method === 'PATCH') {
          return json({ ...existingProduct, version: 7 });
        }
        if (url.includes('/seller/products')) return json([existingProduct]);
        if (url.includes('/seller/program')) return json({ limits: null });
        return json({});
      }),
    );

    window.location.hash = '#/seller/products/prod-1/edit';
    wrap(<ProductEditorPage id="prod-1" />);
    await screen.findByTestId('category-fields');

    vi.useFakeTimers();

    // First save: user cancels auto-return
    fireEvent.click(screen.getByTestId('listing-agree'));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Lưu thay đổi/i }));
      await Promise.resolve();
      await Promise.resolve();
    });
    const dialog1 = screen.getByTestId('save-success-dialog');
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(dialog1).toHaveTextContent(/sau 4 giây/);

    fireEvent.click(within(dialog1).getByRole('button', { name: /Hủy trở về/i }));
    expect(screen.queryByTestId('save-success-dialog')).toBeNull();
    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(window.location.hash).toBe('#/seller/products/prod-1/edit');

    // Second save: let countdown complete to 0
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /Lưu thay đổi/i }));
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getByTestId('save-success-dialog')).toHaveTextContent(/sau 5 giây/);
    for (let i = 0; i < 5; i += 1) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }
    expect(window.location.hash).toBe('#/seller/products?saved=prod-1');
  });

  it('auto-populates hidden freshness from condition when saving an auction product in a schema category', async () => {
    let postedBody: Record<string, unknown> | null = null;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);
        if (url.includes('/categories')) return json(categories);
        if (url.includes('/seller/products') && init?.method === 'POST') {
          postedBody = JSON.parse(String(init.body)) as Record<string, unknown>;
          return json({ ...existingProduct, id: 'prod-auc', sale_mode: 'AUCTION', fixed_sale_enabled: false, auction_enabled: true });
        }
        if (url.includes('/seller/media')) return json({ url: '/api/v1/media/uploaded' });
        if (url.includes('/seller/program')) return json({ limits: null });
        return json({});
      }),
    );

    window.location.hash = '#/seller/products/new?mode=auction';
    wrap(<ProductEditorPage />);

    const fields = await screen.findByTestId('category-fields');
    expect(within(fields).queryByLabelText(/Độ mới/i)).toBeNull();

    fireEvent.change(screen.getByLabelText(/Tên sản phẩm/i), { target: { value: 'Bình gốm đấu giá' } });
    fireEvent.change(screen.getByLabelText(/Tình trạng sản phẩm/i), { target: { value: 'USED' } });
    fireEvent.change(screen.getByLabelText(/Mô tả chi tiết/i), { target: { value: 'Bình gốm cổ men ngọc nguyên bản' } });
    fireEvent.change(screen.getByLabelText(/Năm sản xuất/i), { target: { value: '1998' } });
    fireEvent.change(screen.getByLabelText(/Xuất xứ/i), { target: { value: 'Bát Tràng' } });
    fireEvent.change(screen.getByLabelText(/Giấy tờ kèm theo/i), { target: { value: 'Không có giấy tờ' } });
    fireEvent.change(screen.getByTestId('estimated-value'), { target: { value: '2000000' } });

    const file = new File(['img'], 'photo.webp', { type: 'image/webp' });
    fireEvent.change(screen.getByTestId('image-upload'), { target: { files: [file] } });
    await screen.findByAltText('Ảnh bìa đã tải lên');

    fireEvent.click(screen.getByTestId('listing-agree'));
    fireEvent.click(screen.getByRole('button', { name: /Đăng sản phẩm đấu giá/i }));

    const dialog = await screen.findByTestId('save-success-dialog');
    expect((postedBody as { attributes?: Record<string, string> } | null)?.attributes?.freshness).toBe('Đã qua sử dụng (dưới 80%)');
    fireEvent.click(within(dialog).getByRole('button', { name: /Trở về ngay/i }));
    await waitFor(() => expect(window.location.hash).toBe('#/seller/products?saved=prod-auc'));
  });

  it('shows balanced "?" hover guide, nx-page-title heading, and left-aligned "Gửi duyệt" button', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('/seller/products')) return json([existingProduct]);
        return json({});
      }),
    );

    window.location.hash = '#/seller/products?saved=prod-1';
    wrap(<SellerProductsPage />);

    const notice = await screen.findByRole('status');
    expect(notice).toHaveTextContent('Lưu thành công');
    expect(notice).not.toHaveTextContent('Đã tạo sản phẩm');

    const heading = screen.getByRole('heading', { level: 1, name: 'Quản lý sản phẩm & niêm yết' });
    expect(heading.className).toContain('nx-page-title');

    const trigger = screen.getByTestId('listing-guide-trigger');
    expect(trigger).toHaveTextContent('?');
    expect(trigger.className).toContain('size-8');
    expect(trigger.className).toContain('sm:size-10');
    expect(screen.queryByTestId('listing-guide-tooltip')).toBeNull();
    fireEvent.mouseEnter(trigger);
    const tooltip = await screen.findByTestId('listing-guide-tooltip');
    expect(tooltip).toHaveTextContent('Cách Đăng bán & Đăng đấu giá');
    fireEvent.mouseLeave(trigger);
    expect(screen.queryByTestId('listing-guide-tooltip')).toBeNull();

    const modCell = await screen.findByTestId('moderation-cell-CER-2612-0001');
    expect(modCell.className).toContain('items-start');
    expect(within(modCell).getByText('Chưa gửi duyệt')).toBeInTheDocument();
    expect(within(modCell).getByRole('button', { name: /Gửi duyệt/i })).toBeInTheDocument();
  });
});
