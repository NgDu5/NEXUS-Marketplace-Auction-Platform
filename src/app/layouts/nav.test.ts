import { describe, expect, it } from 'vitest';
import { activeNavItem, NAV } from './nav';
import type { Workspace } from '../../features/identity/workspaces';

const labelAt = (workspace: Workspace, route: string) => {
  const [path, qs = ''] = route.split('?');
  return activeNavItem(NAV[workspace].groups, path, new URLSearchParams(qs))?.label ?? null;
};

describe('sidebar: exactly one entry stands for the current page', () => {
  it('seller product area: list, sale form, auction form and edit page', () => {
    expect(labelAt('seller', 'seller/products')).toBe('Danh sách sản phẩm');
    expect(labelAt('seller', 'seller/products/new?mode=sale')).toBe('Đăng bán (giá cố định)');
    expect(labelAt('seller', 'seller/products/new?mode=auction')).toBe('Đăng đấu giá (độc bản)');
    expect(labelAt('seller', 'seller/products/new')).toBe('Đăng bán (giá cố định)');
    expect(labelAt('seller', 'seller/products/abc/edit')).toBe('Danh sách sản phẩm');
  });

  it('seller stock area keeps its own sub pages apart', () => {
    expect(labelAt('seller', 'seller/inventory')).toBe('Tồn kho');
    expect(labelAt('seller', 'seller/inventory/adjust')).toBe('Điều chỉnh tồn');
    // "Lịch sử tồn kho" is hidden for now (shared/lib/hiddenPages): its address falls back to the stock entry
    expect(labelAt('seller', 'seller/inventory/ledger')).not.toBe('Lịch sử tồn kho');
  });

  it('seller auctions and orders', () => {
    expect(labelAt('seller', 'seller/auctions')).toBe('Quản lý phiên');
    expect(labelAt('seller', 'seller/auctions/new')).toBe('Tạo phiên đấu giá');
    expect(labelAt('seller', 'seller/orders/123')).toBe('Chờ chuẩn bị & giao');
    expect(labelAt('seller', 'seller/shipments')).toBe('Vận đơn');
  });

  it('support and admin: the exception queue no longer lights up with cases, orders or reviews', () => {
    for (const w of ['operations', 'admin'] as const) {
      expect(labelAt(w, 'operations')).toBe('Hàng đợi đối soát');
      expect(labelAt(w, 'operations/cases')).toBe('Hồ sơ khiếu nại & hủy');
      expect(labelAt(w, 'operations/cases/9')).toBe('Hồ sơ khiếu nại & hủy');
      expect(labelAt(w, 'operations/orders')).toBe('Tất cả đơn hàng');
      expect(labelAt(w, 'operations/orders/5')).toBe('Tất cả đơn hàng');
      expect(labelAt(w, 'operations/seller-applications')).toBe('Duyệt hồ sơ bán hàng');
      expect(labelAt(w, 'operations/sellers')).toBe('Cấp tin cậy người bán');
      expect(labelAt(w, 'operations/payout-holds')).toBe('Giữ tiền & duyệt giải ngân');
      expect(labelAt(w, 'operations/moderation')).toBe('Kiểm duyệt sản phẩm');
    }
  });

  it('admin pages and buyer pages', () => {
    expect(labelAt('admin', 'admin/audit')).toBe('Nhật ký kiểm toán');
    expect(labelAt('admin', 'admin/auction-events')).toBe('Mở phiên đấu giá chung');
    expect(labelAt('admin', 'admin/refunds')).toBe('Duyệt hoàn tiền');
    expect(labelAt('buyer', 'orders/abc')).toBe('Đơn hàng của tôi');
    expect(labelAt('buyer', 'checkout')).toBe('Giỏ hàng & Đặt hàng');
    expect(labelAt('buyer', 'wallet')).toBe('Ví của tôi');
  });

  it('a page that no entry stands for lights nothing', () => {
    expect(labelAt('seller', 'somewhere/else')).toBeNull();
  });
});

describe('sidebar: every entry lights only itself', () => {
  for (const workspace of ['buyer', 'seller', 'operations', 'admin'] as const) {
    it(`${workspace}: each entry is the single current entry on its own page`, () => {
      const items = NAV[workspace].groups.flatMap((g) => g.items);
      for (const item of items) {
        const [path, qs = ''] = item.to.split('?');
        const current = activeNavItem(NAV[workspace].groups, path, new URLSearchParams(qs));
        // two entries may share a page (the account block of a seller also exists once per role); the page still has exactly one current entry
        expect(current, `${workspace}: ${item.to}`).not.toBeNull();
        expect(current!.to.split('?')[0], `${workspace}: ${item.to}`).toBe(path);
      }
    });
  }
});
