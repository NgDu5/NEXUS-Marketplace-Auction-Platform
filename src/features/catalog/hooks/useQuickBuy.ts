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
  const run = async (product: Product, toCart: boolean) => {
    if (!me) { go('login?next=' + encodeURIComponent('products/' + product.id)); return; }
    setBusy(product.id + (toCart ? ':buy' : ':cart')); setError(null);
    try { await addToCart(client, product.id, 1); await client.invalidateQueries({ queryKey: checkoutKeys.cart }); if (toCart) go('cart'); }
    catch (e) { setError(e as Error); }
    finally { setBusy(null); }
  };
  const allowed = (product: Product) => !me || (can('CART.MANAGE') && me.id !== product.seller_id);
  return { run, busy, error, allowed };
}

export type QuickBuy = ReturnType<typeof useQuickBuy>;
