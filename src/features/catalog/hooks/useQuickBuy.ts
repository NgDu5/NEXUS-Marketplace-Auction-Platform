import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { addToCart, checkoutKeys } from '../../checkout/api';
import type { Product } from '../types';
import { go } from '../../../shared/lib/navigation';

export function useQuickBuy() {
  const { me, can } = useSession();
  const client = useQueryClient();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);
  /** {@code toCheckout} buys one unit now, without touching the cart; otherwise saves one unit in the cart. Resolves true when that happened. */
  const run = async (product: Product, toCart: boolean): Promise<boolean> => {
    if (!me) { go('login?next=' + encodeURIComponent('products/' + product.id)); return false; }
    if (toCart) { go(`checkout?product=${product.id}&qty=1`); return true; }
    setBusy(product.id + ':cart'); setError(null);
    try { await addToCart(client, product.id, 1); await client.invalidateQueries({ queryKey: checkoutKeys.cart }); return true; }
    catch (e) { setError(e as Error); return false; }
    finally { setBusy(null); }
  };
  const allowed = (product: Product) => !me || (can('CART.MANAGE') && me.id !== product.seller_id);
  return { run, busy, error, allowed };
}

export type QuickBuy = ReturnType<typeof useQuickBuy>;
