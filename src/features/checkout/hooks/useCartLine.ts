import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { checkoutKeys, putCartLine } from '../api';
import type { CartLine } from '../types';

export function useCartLine(item: CartLine) {
  const [qty, setQty] = useState(item.quantity);
  const client = useQueryClient();
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);
  const available = item.available_quantity;
  const update = async (next: number) => {
    setBusy(true); setError(null);
    try { await putCartLine(item.product_id, next); setQty(next); await client.invalidateQueries({ queryKey: checkoutKeys.cart }); }
    catch (e) { setError(e as Error); setQty(item.quantity); }
    finally { setBusy(false); }
  };
  const short = available < qty || item.status !== 'ACTIVE';
  return { qty, error, busy, available, update, short };
}
