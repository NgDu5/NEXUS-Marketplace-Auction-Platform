import type { AttributeField, Product, ProductBody, ProductCondition, ProductSort, ProductStatus } from './types';
import { big } from '../../shared/lib/format';

export const conditionLabel = (condition: ProductCondition, newText = 'Mới') => (condition === 'USED' ? 'Đã qua sử dụng' : newText);

export function sortProducts(products: readonly Product[], sort: ProductSort): Product[] {
  const items = [...products];
  if (sort === 'price_asc') items.sort((a, b) => (big(a.price_amount) < big(b.price_amount) ? -1 : 1));
  if (sort === 'price_desc') items.sort((a, b) => (big(a.price_amount) > big(b.price_amount) ? -1 : 1));
  return items;
}

export const canQuickBuy = (allowedToBuy: boolean, available: number) => allowedToBuy && available > 0;

export const relatedProducts = (products: readonly Product[], product: Product) => products.filter((r) => r.seller_id === product.seller_id && r.id !== product.id);

export type SellerKind = '' | 'sale' | 'auction';
export type SellerSort = 'newest' | 'title' | 'category' | 'moderation' | 'stock' | 'price';
export type SortDir = 'asc' | 'desc';

export function filterSellerProducts(products: readonly Product[], status: string, text: string, kind: SellerKind = ''): Product[] {
  const needle = text.toLowerCase();
  return products.filter((p) => (!status || p.status === status) && (!text || (p.sku_code + ' ' + p.title).toLowerCase().includes(needle))
    && (!kind || (kind === 'auction' ? p.sale_mode !== 'FIXED_PRICE' : p.sale_mode !== 'AUCTION')));
}

/** Sorts the seller's product table by the clicked column; ties keep the incoming (newest first) order. */
export function sortSellerProducts(list: readonly Product[], by: SellerSort, dir: SortDir): Product[] {
  if (by === 'newest') return [...list];
  const key = (p: Product): string | number => by === 'title' ? p.title.toLowerCase() : by === 'category' ? p.category_name.toLowerCase() : by === 'moderation' ? p.moderation_status : by === 'stock' ? p.available_quantity : Number(p.price_amount);
  const sign = dir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => { const x = key(a), y = key(b); return (x < y ? -1 : x > y ? 1 : 0) * sign; });
}

export const countByStatus = (products: readonly Product[], status: ProductStatus) => products.filter((p) => p.status === status).length;

export const ATTRIBUTE_LABELS: Record<string, string> = {
  year: 'Năm sản xuất', freshness: 'Độ mới', origin: 'Xuất xứ', papers: 'Giấy tờ kèm theo', material: 'Chất liệu', size: 'Kích thước', maker: 'Nghệ nhân hoặc lò gốm',
  brand: 'Hãng / thương hiệu', model: 'Model', lens: 'Tình trạng ống kính', leather: 'Chất liệu da', serial: 'Số seri',
};

/** The fields of a product as label / value rows, in the order the seller filled them. */
export const attributeRows = (attributes?: Record<string, string>): [string, string][] => Object.entries(attributes ?? {}).map(([k, v]) => [ATTRIBUTE_LABELS[k] ?? k, v]);

/** The category fields the form sent (inputs are named attr.<key>), blanks left out. */
export const attributesOf = (form: Record<string, string>): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(form)) if (name.startsWith('attr.') && value.trim()) out[name.slice(5)] = value.trim();
  return out;
};

export function toProductBody(form: Record<string, string>, image: string, current?: Product, documents?: readonly string[], gallery?: readonly string[]): ProductBody {
  return {
    attributes: attributesOf(form),
    categoryId: form.categoryId, title: form.title, description: form.description, ...(form.condition ? { condition: form.condition as ProductCondition } : {}),
    ...(form.price ? { price: form.price.replace(/\D/g, '') } : {}), ...(form.estimatedValue ? { estimatedValue: form.estimatedValue.replace(/\D/g, ''), estimateBasis: (form.estimateBasis || '').trim() } : {}),
    image, ...(documents ? { documents: [...documents] } : {}), ...(gallery ? { gallery: [...gallery] } : {}),
    // the form has no publishing switch: a new product goes on sale once the reviewer approves it, an edited one keeps the state the seller set from the product list
    status: (form.status || current?.status || 'ACTIVE') as ProductStatus,
    saleMode: (form.saleMode || 'FIXED_PRICE') as ProductBody['saleMode'], ...(current ? { version: current.version } : { initialQuantity: Number(form.initialQuantity || 0) }),
  };
}

export const WITH_PAPERS = 'Có giấy tờ kèm theo';
export const MAX_DOCUMENTS = 5;
/** The cover image and up to eight other angles. */
export const MAX_PHOTOS = 9;
export type FieldErrors = Record<string, string>;

const digits = (text: string | undefined) => (text ?? '').replace(/\D/g, '');
const vnd = (n: number) => n.toLocaleString('vi-VN') + ' ₫';

/**
 * Checks the posting form the way the server will, so each problem is told next to its own field in plain words instead of one line at the top.
 * Keys are the field names of the form (attr.<key> for the fields of the category), 'image' and 'documents'.
 */
export function validateProduct(form: Record<string, string>, ctx: { auction: boolean; isNew: boolean; image: string; documents: readonly string[]; schema: readonly AttributeField[] }): FieldErrors {
  const e: FieldErrors = {};
  const title = (form.title ?? '').trim();
  if (!title) e.title = 'Nhập tên sản phẩm.'; else if (title.length > 200) e.title = 'Tên sản phẩm tối đa 200 ký tự.';
  if (!form.categoryId) e.categoryId = 'Chọn danh mục cho sản phẩm.';
  if (!(form.description ?? '').trim()) e.description = 'Nhập mô tả chi tiết: tình trạng, kích thước, điểm đáng chú ý.';
  if (!ctx.image) e.image = 'Tải lên ảnh đại diện của sản phẩm từ máy của bạn.';
  if (ctx.auction) {
    const value = digits(form.estimatedValue);
    if (!value) e.estimatedValue = 'Nhập giá trị ước tính của sản phẩm.'; else if (Number(value) < 50000 || Number(value) > 100000000) e.estimatedValue = 'Giá trị ước tính từ ' + vnd(50000) + ' đến ' + vnd(100000000) + '.';
    if (ctx.schema.length === 0) {
      const basis = (form.estimateBasis ?? '').trim();
      if (basis.length < 10) e.estimateBasis = 'Nêu căn cứ giá trị ước tính (hóa đơn mua, sản phẩm tương tự đã bán...), tối thiểu 10 ký tự.'; else if (basis.length > 500) e.estimateBasis = 'Căn cứ tối đa 500 ký tự.';
    }
  } else {
    const price = digits(form.price);
    if (!price) e.price = 'Nhập giá niêm yết.'; else if (Number(price) < 1000 || Number(price) > 100000000) e.price = 'Giá niêm yết từ ' + vnd(1000) + ' đến ' + vnd(100000000) + '.';
    if (ctx.isNew) { const q = (form.initialQuantity ?? '0').trim(); if (!/^\d{1,6}$/.test(q) || Number(q) > 100000) e.initialQuantity = 'Số lượng ban đầu là số nguyên từ 0 đến 100.000.'; }
  }
  for (const f of ctx.schema) {
    if (f.key === 'freshness') continue;
    const value = (form['attr.' + f.key] ?? '').trim();
    if (!value) { if (f.required && ctx.auction) e['attr.' + f.key] = (f.type === 'select' ? 'Chọn ' : 'Nhập ') + f.label.toLowerCase() + ' của sản phẩm.'; }
    else if (f.type === 'number' && !/^\d{4}$/.test(value)) e['attr.' + f.key] = f.label + ' gồm 4 chữ số, ví dụ 1998.';
  }
  if (ctx.auction && form['attr.papers'] === WITH_PAPERS && ctx.documents.length === 0) e.documents = `Bạn chọn "${WITH_PAPERS}": tải lên ít nhất một ảnh giấy tờ (hóa đơn, giấy chứng nhận...) hoặc đổi thành "Không có giấy tờ".`;
  return e;
}
