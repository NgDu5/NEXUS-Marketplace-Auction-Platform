import { useQueries } from '@tanstack/react-query';
import { api } from '../../../shared/api/client';
import { catalogKeys } from '../../catalog/api';
import type { Product } from '../../catalog/types';
import type { CartLine } from '../types';

export function useProductDetails(items: readonly CartLine[]) {
  const results = useQueries({ queries: items.map((i) => ({ queryKey: catalogKeys.product(i.product_id), queryFn: () => api<Product>('/products/' + i.product_id), staleTime: 30000 })) });
  return Object.fromEntries(items.map((i, n) => [i.product_id, results[n]?.data])) as Record<string, Product | undefined>;
}
