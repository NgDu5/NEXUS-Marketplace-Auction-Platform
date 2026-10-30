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

export function filterSellerProducts(products: readonly Product[], status: string, text: string): Product[] {
  const needle = text.toLowerCase();
  return products.filter((p) => (!status || p.status === status) && (!text || (p.sku_code + ' ' + p.title).toLowerCase().includes(needle)));
}

export const countByStatus = (products: readonly Product[], status: ProductStatus) => products.filter((p) => p.status === status).length;

export function toProductBody(form: Record<string, string>, image: string, current?: Product): ProductBody {
  return {
    categoryId: form.categoryId, title: form.title, description: form.description, condition: form.condition as ProductCondition,
    price: form.price.replace(/\D/g, ''), image, status: form.status as ProductStatus, saleMode: (form.saleMode || 'FIXED_PRICE') as ProductBody['saleMode'], ...(current ? { version: current.version } : { initialQuantity: Number(form.initialQuantity || 0) }),
  };
}

export const IMAGE_ASSETS: readonly [string, string][] = [
  ['/assets/stitch/bowl.webp', 'Gốm'], ['/assets/stitch/strap.webp', 'Dây da'], ['/assets/stitch/camera.webp', 'Máy ảnh'], ['/assets/stitch/gallery.webp', 'Phòng trưng bày'],
  ['/assets/stitch/remote/985646b3728cf41f.webp', 'Máy ảnh Leica M3'], ['/assets/stitch/remote/992200249405ffb8.webp', 'Đồng hồ Omega'], ['/assets/stitch/remote/b131f4839e5fa1ae.webp', 'Bình gốm lam'],
  ['/assets/stitch/remote/e37a6b4f7c2f3106.webp', 'Tranh khắc gỗ'], ['/assets/stitch/remote/693e3414294336ef.webp', 'Ống kính Summicron'], ['/assets/stitch/remote/f39a0b9767e0e56b.webp', 'Đĩa sơn mài'],
  ['/assets/stitch/artifact.svg', 'Ảnh mặc định'],
];
