import { queryOptions } from '@tanstack/react-query';
import { api, command, upload } from '../../shared/api/client';
import type { AdminCategory, Category, ModerationRow, Product, ProductBody, UploadedImage } from './types';

export const catalogKeys = {
  lists: ['catalog'] as const,
  list: (q: string, category: string, page: number, sort = 'newest', min = '', max = '') => ['catalog', q, category, page, sort, min, max] as const,
  product: (id: string) => ['product', id] as const,
  categories: ['categories'] as const,
  sellerProducts: ['seller-products'] as const,
  moderation: ['moderation'] as const,
  adminCategories: ['admin-categories'] as const,
};

export const PAGE_SIZE = 24;

export const categoriesQuery = () => queryOptions({ queryKey: catalogKeys.categories, queryFn: () => api<Category[]>('/categories') });

export const productListQuery = (q: string, category: string, page: number, sort = 'newest', min = '', max = '', inStock = false) => queryOptions({
  queryKey: [...catalogKeys.list(q, category, page, sort, min, max), inStock],
  queryFn: () => api<Product[]>(`/products?q=${encodeURIComponent(q)}&page=${page}&sort=${encodeURIComponent(sort)}${category ? '&category=' + category : ''}${min ? '&minPrice=' + encodeURIComponent(min) : ''}${max ? '&maxPrice=' + encodeURIComponent(max) : ''}${inStock ? '&inStock=true' : ''}`),
});

export const homeProductsQuery = (category: string) => queryOptions({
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

export const adminCategoriesQuery = () => queryOptions({ queryKey: catalogKeys.adminCategories, queryFn: () => api<AdminCategory[]>('/admin/categories') });
export const createCategory = (code: string, name: string) => command<AdminCategory>('/admin/categories', { code, name });
export const updateCategory = (c: AdminCategory, name: string, status: string) => command<AdminCategory>('/admin/categories/' + c.id, { name, status, version: c.version }, 'PATCH');

export const uploadProductImage = (file: File) => upload<UploadedImage>('/seller/media', file);
