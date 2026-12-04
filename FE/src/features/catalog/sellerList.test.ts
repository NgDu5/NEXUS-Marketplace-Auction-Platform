import { describe, expect, it } from 'vitest';
import type { Product } from './types';
import { attributeRows, filterSellerProducts, sortSellerProducts, toProductBody } from './model';

const p = (id: string, title: string, mode: Product['sale_mode'], price: string, stock: number, category = 'Gốm', moderation: Product['moderation_status'] = 'APPROVED'): Product => ({
  id, seller_id: 's', category_id: 'c', sku_code: id.padStart(9, '0'), title, description: '', condition: 'NEW', price_amount: price, main_image_ref: '/x', fixed_sale_enabled: mode !== 'AUCTION', auction_enabled: mode !== 'FIXED_PRICE',
  status: 'ACTIVE', version: 1, available_quantity: stock, category_name: category, seller_name: 'S', moderation_status: moderation, moderation_reason: null, sale_mode: mode,
});
const list = [p('1', 'Cốc', 'FIXED_PRICE', '300000', 5), p('2', 'Bình', 'AUCTION', '1000000', 1, 'Tranh'), p('3', 'Ấm', 'BOTH', '200000', 0, 'Gốm', 'PENDING')];

describe('seller product list', () => {
  it('splits the list into sale items and auction items', () => {
    expect(filterSellerProducts(list, '', '', 'sale').map((x) => x.id)).toEqual(['1', '3']);
    expect(filterSellerProducts(list, '', '', 'auction').map((x) => x.id)).toEqual(['2', '3']);
    expect(filterSellerProducts(list, '', '').map((x) => x.id)).toEqual(['1', '2', '3']);
  });

  it('sorts by the clicked column in both directions and keeps the order for newest', () => {
    expect(sortSellerProducts(list, 'price', 'asc').map((x) => x.id)).toEqual(['3', '1', '2']);
    expect(sortSellerProducts(list, 'price', 'desc').map((x) => x.id)).toEqual(['2', '1', '3']);
    expect(sortSellerProducts(list, 'stock', 'asc').map((x) => x.id)).toEqual(['3', '2', '1']);
    expect(sortSellerProducts(list, 'category', 'asc').map((x) => x.id)).toEqual(['1', '3', '2']);
    expect(sortSellerProducts(list, 'moderation', 'asc').map((x) => x.id)).toEqual(['1', '2', '3']);
    expect(sortSellerProducts(list, 'newest', 'asc').map((x) => x.id)).toEqual(['1', '2', '3']);
  });
});

describe('product body', () => {
  const form = { categoryId: 'c', title: 'Bình', description: 'Mô tả', status: 'ACTIVE' };
  it('a sale product sends its price and no estimate', () => {
    const body = toProductBody({ ...form, saleMode: 'FIXED_PRICE', price: '1.000.000', initialQuantity: '3' }, '/img');
    expect(body.price).toBe('1000000');
    expect(body.estimatedValue).toBeUndefined();
    expect(body.saleMode).toBe('FIXED_PRICE');
  });

  it('an auction product sends the estimated value and its basis instead of a price, with no physical condition', () => {
    const body = toProductBody({ ...form, saleMode: 'AUCTION', estimatedValue: '5.000.000', estimateBasis: '  Hóa đơn 2021  ', initialQuantity: '1' }, '/img');
    expect(body.price).toBeUndefined();
    expect(body.estimatedValue).toBe('5000000');
    expect(body.estimateBasis).toBe('Hóa đơn 2021');
    expect(body.condition).toBeUndefined();
    expect(body.saleMode).toBe('AUCTION');
  });
});

describe('category fields', () => {
  const form = { categoryId: 'c', title: 'Bát', description: 'Bát gốm', status: 'ACTIVE', saleMode: 'AUCTION', estimatedValue: '2.000.000', initialQuantity: '1' };

  it('sends the fields named attr.<key> as attributes and leaves blanks out', () => {
    const body = toProductBody({ ...form, 'attr.year': ' 1998 ', 'attr.origin': 'Bát Tràng', 'attr.maker': '   ' }, '/img');
    expect(body.attributes).toEqual({ year: '1998', origin: 'Bát Tràng' });
  });

  it('shows the stored fields as label / value rows, with the key as a fallback label', () => {
    expect(attributeRows({ year: '1998', lens: '50mm f/2', custom: 'x' })).toEqual([['Năm sản xuất', '1998'], ['Tình trạng ống kính', '50mm f/2'], ['custom', 'x']]);
    expect(attributeRows(undefined)).toEqual([]);
  });
});
