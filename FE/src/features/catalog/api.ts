import { queryOptions } from '@tanstack/react-query';
import { api, command, upload } from '../../shared/api/client';
import type { AdminCategory, Category, ModerationRow, Product, ProductBody, ProductSort, Shop, UploadedImage } from './types';

export const catalogKeys = {
  lists: ['catalog'] as const,
  list: (q: string, category: string, page: number, sort = 'newest', min = '', max = '') => ['catalog', q, category, page, sort, min, max] as const,
  product: (id: string) => ['product', id] as const,
  categories: ['categories'] as const,
  sellerProducts: ['seller-products'] as const,
  moderation: ['moderation'] as const,
  adminCategories: ['admin-categories'] as const,
  shop: (id: string) => ['shop', id] as const,
  shopProducts: (id: string) => ['shop-products', id] as const,
};

export const PAGE_SIZE = 24;

/** 0 for ordinary categories, 1 for "… khác" leftovers, 2 for the catch-all "Khác": leftovers close every list. */
const leftoverRank = (name: string) => (/^khác$/i.test(name.trim()) ? 2 : /\skhác$/i.test(name.trim()) ? 1 : 0);
/** Vietnamese alphabetical order for every category list in the app. */
export const byCategoryName = <T extends { name: string }>(list: T[]): T[] =>
  [...list].sort((a, b) => leftoverRank(a.name) - leftoverRank(b.name) || a.name.localeCompare(b.name, 'vi'));

export const categoriesQuery = () => queryOptions({ queryKey: catalogKeys.categories, queryFn: () => api<Category[]>('/categories'), select: byCategoryName });

/** How many products match the same filters as the list, for the page numbers. */
export const productCountQuery = (filters: { q?: string; category?: string; min?: string; max?: string; inStock?: boolean; maker?: string; period?: string; seller?: string }) => {
  const params = new URLSearchParams();
  const add = (key: string, value: string | undefined) => { if (value) params.set(key, value); };
  add('q', filters.q); add('category', filters.category); add('minPrice', filters.min); add('maxPrice', filters.max);
  add('inStock', filters.inStock ? 'true' : undefined); add('maker', filters.maker); add('period', filters.period); add('seller', filters.seller);
  const search = params.toString();
  return queryOptions({ queryKey: ['catalog', 'count', search], queryFn: () => api<{ total: number }>('/products/count' + (search ? '?' + search : '')) });
};

export const productListQuery = (q: string, category: string, page: number, sort = 'newest', min = '', max = '', inStock = false, maker = '', period = '') => queryOptions({
  queryKey: [...catalogKeys.list(q, category, page, sort, min, max), inStock, maker, period],
  queryFn: () => api<Product[]>(`/products?q=${encodeURIComponent(q)}&page=${page}&sort=${encodeURIComponent(sort)}${category ? '&category=' + category : ''}${min ? '&minPrice=' + encodeURIComponent(min) : ''}${max ? '&maxPrice=' + encodeURIComponent(max) : ''}${inStock ? '&inStock=true' : ''}${maker ? '&maker=' + encodeURIComponent(maker) : ''}${period ? '&period=' + encodeURIComponent(period) : ''}`),
});

export const shopQuery = (id: string) => queryOptions({ queryKey: catalogKeys.shop(id), queryFn: () => api<Shop>('/shops/' + id) });

export const shopProductsQuery = (id: string, page: number, sort: ProductSort, inStock: boolean) => queryOptions({
  queryKey: [...catalogKeys.shopProducts(id), page, sort, inStock],
  queryFn: () => api<Product[]>(`/products?seller=${id}&page=${page}&sort=${encodeURIComponent(sort)}${inStock ? '&inStock=true' : ''}`),
});


/** Both return the whole list after the change, so the screens can swap it in without asking again. */

export const homeProductsQuery =(category: string) => queryOptions({
  queryKey: catalogKeys.list('', category, 0),
  queryFn: () => api<Product[]>(`/products?q=&page=0${category ? '&category=' + category : ''}`),
});

export const productQuery = (id: string) => queryOptions({ queryKey: catalogKeys.product(id), queryFn: () => api<Product>('/products/' + id) });

export const sellerProductsQuery = (enabled = true) => queryOptions({ queryKey: catalogKeys.sellerProducts, queryFn: () => api<Product[]>('/seller/products'), enabled });

export const saveProduct = (body: ProductBody, id?: string, key?: string) => command<Product>(id ? '/seller/products/' + id : '/seller/products', body, id ? 'PATCH' : 'POST', id ? undefined : key);

export const submitProduct = (id: string) => command<Product>('/seller/products/' + id + '/submit');

export const moderationQueueQuery = (status: string) => queryOptions({
  queryKey: [...catalogKeys.moderation, status], queryFn: () => api<ModerationRow[]>('/operations/moderation/products?status=' + encodeURIComponent(status)), refetchInterval: 15000,
});
export const approveProduct = (id: string, reason: string) => command('/operations/moderation/products/' + id + '/approve', { reason });
export const rejectProduct = (id: string, reason: string) => command('/operations/moderation/products/' + id + '/reject', { reason });

export const adminCategoriesQuery = () => queryOptions({ queryKey: catalogKeys.adminCategories, queryFn: () => api<AdminCategory[]>('/admin/categories'), select: byCategoryName });
export const createCategory = (code: string, name: string) => command<AdminCategory>('/admin/categories', { code, name });
export const updateCategory = (c: AdminCategory, name: string, status: string) => command<AdminCategory>('/admin/categories/' + c.id, { name, status, version: c.version }, 'PATCH');

export const uploadProductImage = (file: File) => upload<UploadedImage>('/seller/media', file);
