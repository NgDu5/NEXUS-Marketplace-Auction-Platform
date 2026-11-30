import { queryOptions } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import { withQuery } from '../../shared/lib/router';

interface SavedSearchFilters {
  q: string; category: string | null; minPrice: number | null; maxPrice: number | null;
  inStock: boolean; maker: string; period: string;
}

export interface SearchFormFilters {
  q: string; category: string; min: string; max: string; stock: boolean; maker: string; period: string;
}

export interface SavedSearchInput { name: string; filters: SavedSearchFilters; alerts: boolean }
export interface SavedSearch extends SavedSearchInput { id: string; createdAt: string }

export const savedSearchKey = ['saved-searches'] as const;
const resource = '/me/saved-searches';
export const savedSearchesQuery = () => queryOptions({ queryKey: savedSearchKey, queryFn: () => api<SavedSearch[]>(resource) });
export const saveSearch = (input: SavedSearchInput, id?: string) =>
  command<SavedSearch>(id ? resource + '/' + id : resource, input, id ? 'PUT' : 'POST');
export const changeAlerts = (id: string, alerts: boolean) =>
  command<SavedSearch>(resource + '/' + id + '/alerts', { alerts }, 'PATCH');
export const removeSearch = (id: string) => command<{ removed: boolean }>(resource + '/' + id, undefined, 'DELETE');

export const formFiltersFromQuery = (query: URLSearchParams): SearchFormFilters => ({
  q: query.get('q') ?? '', category: query.get('category') ?? '', min: query.get('min') ?? '',
  max: query.get('max') ?? '', stock: query.get('stock') === '1', maker: query.get('maker') ?? '', period: query.get('period') ?? '',
});

export const formFiltersFromSearch = (filters: SavedSearchFilters): SearchFormFilters => ({
  q: filters.q, category: filters.category ?? '', min: String(filters.minPrice ?? ''),
  max: String(filters.maxPrice ?? ''), stock: filters.inStock, maker: filters.maker, period: filters.period,
});

export const hasSearchFilters = (f: SearchFormFilters) =>
  !!(f.q.trim() || f.category || f.min || f.max || f.stock || f.maker.trim() || f.period.trim());

export function searchPath(path: string, f: SearchFormFilters, params: Record<string, string | number | undefined> = {}) {
  return withQuery(path, { ...f, stock: f.stock ? 1 : undefined, ...params });
}

export function inputFromForm(name: string, f: SearchFormFilters, alerts: boolean): SavedSearchInput {
  const minPrice = f.min.trim() ? Number(f.min) : null;
  const maxPrice = f.max.trim() ? Number(f.max) : null;
  if (!name.trim()) throw new Error('Nhập tên để nhận biết tìm kiếm này.');
  if (!hasSearchFilters(f)) throw new Error('Chọn ít nhất một bộ lọc.');
  if ((minPrice !== null && (!Number.isSafeInteger(minPrice) || minPrice < 0))
      || (maxPrice !== null && (!Number.isSafeInteger(maxPrice) || maxPrice < 0))
      || (minPrice !== null && maxPrice !== null && minPrice > maxPrice)) {
    throw new Error('Nhập khoảng giá hợp lệ bằng đồng Việt Nam.');
  }
  return { name: name.trim(), alerts, filters: { q: f.q.trim(), category: f.category || null, minPrice, maxPrice,
    inStock: f.stock, maker: f.maker.trim(), period: f.period.trim() } };
}
