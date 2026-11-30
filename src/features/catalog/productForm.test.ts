import { describe, expect, it } from 'vitest';
import { WITH_PAPERS, toProductBody, validateProduct } from './model';
import type { AttributeField } from './types';

const schema: AttributeField[] = [
  { key: 'year', label: 'Năm sản xuất', type: 'number', required: true, options: [] },
  { key: 'papers', label: 'Giấy tờ kèm theo', type: 'select', required: true, options: [WITH_PAPERS, 'Không có giấy tờ'] },
];
const base = { title: 'Bình gốm', categoryId: 'c1', description: 'Bình men ngọc', price: '1.500.000', initialQuantity: '2' };
const ctx = { auction: false, isNew: true, image: '/api/v1/media/a', documents: [] as string[], schema: [] as AttributeField[] };

describe('validateProduct', () => {
  it('accepts a complete fixed price product', () => expect(validateProduct(base, ctx)).toEqual({}));

  it('tells each problem next to its own field', () => {
    const e = validateProduct({ title: '  ', categoryId: '', description: '', price: '', initialQuantity: 'abc' }, { ...ctx, image: '' });
    expect(Object.keys(e).sort()).toEqual(['categoryId', 'description', 'image', 'initialQuantity', 'price', 'title']);
    expect(e.image).toMatch(/Tải lên ảnh/);
  });

  it('keeps the price and the quantity inside the limits', () => {
    expect(validateProduct({ ...base, price: '500' }, ctx).price).toMatch(/1\.000/);
    expect(validateProduct({ ...base, price: '200.000.000' }, ctx).price).toMatch(/100\.000\.000/);
    expect(validateProduct({ ...base, initialQuantity: '100001' }, ctx).initialQuantity).toBeDefined();
  });

  it('asks an auction product for the estimate, the required fields and a four digit year', () => {
    const auction = { ...ctx, auction: true, schema };
    const e = validateProduct({ ...base, price: '', estimatedValue: '10.000' }, auction);
    expect(e.estimatedValue).toMatch(/50\.000/);
    expect(e['attr.year']).toMatch(/Nhập năm sản xuất/);
    expect(e['attr.papers']).toMatch(/Chọn giấy tờ/);
    expect(validateProduct({ ...base, estimatedValue: '2.000.000', 'attr.year': '98', 'attr.papers': 'Không có giấy tờ' }, auction)['attr.year']).toMatch(/4 chữ số/);
    expect(validateProduct({ ...base, estimatedValue: '2.000.000', 'attr.year': '1998', 'attr.papers': 'Không có giấy tờ' }, auction)).toEqual({});
  });

  it('keeps the free-text basis for a category without fields', () => {
    const auction = { ...ctx, auction: true };
    expect(validateProduct({ ...base, estimatedValue: '2.000.000', estimateBasis: 'ngắn' }, auction).estimateBasis).toBeDefined();
    expect(validateProduct({ ...base, estimatedValue: '2.000.000', estimateBasis: 'Hóa đơn mua năm 2021 số 123' }, auction)).toEqual({});
  });

  it('asks for a photo of the papers only when an auction product says it has papers', () => {
    const auction = { ...ctx, auction: true, schema };
    const form = { ...base, estimatedValue: '2.000.000', 'attr.year': '1998', 'attr.papers': WITH_PAPERS };
    expect(validateProduct(form, auction).documents).toMatch(/ảnh giấy tờ/);
    expect(validateProduct(form, { ...auction, documents: ['/api/v1/media/d'] })).toEqual({});
  });
});

describe('toProductBody without the publishing switch', () => {
  const form = { ...base, saleMode: 'FIXED_PRICE' };
  it('puts a new product on sale (the reviewer decides when it shows)', () => expect(toProductBody(form, '/api/v1/media/a').status).toBe('ACTIVE'));
  it('keeps the state an edited product already has', () => expect(toProductBody(form, '/api/v1/media/a', { version: 3, status: 'INACTIVE' } as never).status).toBe('INACTIVE'));
  it('sends the photos of the papers, or an empty list to clear them', () => {
    expect(toProductBody(form, '/i', undefined, ['/api/v1/media/d']).documents).toEqual(['/api/v1/media/d']);
    expect(toProductBody(form, '/i', undefined, []).documents).toEqual([]);
    expect('documents' in toProductBody(form, '/i')).toBe(false);
  });
});
