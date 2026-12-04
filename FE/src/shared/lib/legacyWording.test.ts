import { describe, expect, it } from 'vitest';
import { plainLegacyNames } from './legacyWording';

describe('plainLegacyNames', () => {
  it('shows the frozen fixture names without the word demo, at any depth', () => {
    const response = [{ product_title_snapshot: 'Hàng đấu giá demo', seller_name: 'Demo Seller B', items: [{ title: 'Bàn phím demo', qty: 2 }], flag: true, none: null }];
    expect(plainLegacyNames(response)).toEqual([{ product_title_snapshot: 'Bình gốm hoa lam', seller_name: 'Người bán B', items: [{ title: 'Dây da thủ công', qty: 2 }], flag: true, none: null }]);
  });
  it('never changes a seller title, an identifier or anything that is not an exact fixture name', () => {
    expect(plainLegacyNames({ title: 'Demo camera của tôi', order_number: 'DEMO-AUCTION-001', note: 'Chuột demo cũ' })).toEqual({ title: 'Demo camera của tôi', order_number: 'DEMO-AUCTION-001', note: 'Chuột demo cũ' });
  });
});
