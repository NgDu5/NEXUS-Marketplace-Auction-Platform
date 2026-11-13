import type { Product, ProductBody, ProductCondition, ProductSort, ProductStatus } from './types';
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
const attributesOf = (form: Record<string, string>): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(form)) if (name.startsWith('attr.') && value.trim()) out[name.slice(5)] = value.trim();
  return out;
};

export function toProductBody(form: Record<string, string>, image: string, current?: Product): ProductBody {
  return {
    attributes: attributesOf(form),
    categoryId: form.categoryId, title: form.title, description: form.description, ...(form.condition ? { condition: form.condition as ProductCondition } : {}),
    ...(form.price ? { price: form.price.replace(/\D/g, '') } : {}), ...(form.estimatedValue ? { estimatedValue: form.estimatedValue.replace(/\D/g, ''), estimateBasis: (form.estimateBasis || '').trim() } : {}),
    image, status: form.status as ProductStatus, saleMode: (form.saleMode || 'FIXED_PRICE') as ProductBody['saleMode'], ...(current ? { version: current.version } : { initialQuantity: Number(form.initialQuantity || 0) }),
  };
}

export const IMAGE_ASSETS: readonly [string, string][] = [
  ['/assets/stitch/bowl.webp', 'Gốm'], ['/assets/stitch/strap.webp', 'Dây da'], ['/assets/stitch/camera.webp', 'Máy ảnh'], ['/assets/stitch/gallery.webp', 'Phòng trưng bày'],
  ['/assets/stitch/remote/985646b3728cf41f.webp', 'Máy ảnh Leica M3'], ['/assets/stitch/remote/992200249405ffb8.webp', 'Đồng hồ Omega'], ['/assets/stitch/remote/b131f4839e5fa1ae.webp', 'Bình gốm lam'],
  ['/assets/stitch/remote/e37a6b4f7c2f3106.webp', 'Tranh khắc gỗ'], ['/assets/stitch/remote/693e3414294336ef.webp', 'Ống kính Summicron'], ['/assets/stitch/remote/f39a0b9767e0e56b.webp', 'Đĩa sơn mài'],
  ['/assets/stitch/artifact.svg', 'Ảnh mặc định'],
];
