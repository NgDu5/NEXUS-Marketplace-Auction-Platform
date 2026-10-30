import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sellerProductsQuery } from '../../catalog/api';
import { stockQuery } from '../api';

export function useStock() {
  const stock = useQuery(stockQuery());
  const products = useQuery(sellerProductsQuery());
  const images = useMemo(() => Object.fromEntries((products.data ?? []).map((p) => [p.id, p.main_image_ref])) as Record<string, string | undefined>, [products.data]);
  return { stock, images };
}
