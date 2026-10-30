import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { addToCart, checkoutKeys } from '../../checkout/api';
import type { Profile } from '../../identity/types';
import type { Product } from '../types';
import { big } from '../../../shared/lib/format';
import { go } from '../../../shared/lib/navigation';

export interface PurchaseState {
  me: Profile | undefined;
  mayBuy: boolean;
  own: boolean;
  canBuy: boolean;
  available: number;
  qty: number; setQty: (qty: number) => void; subtotal: bigint;
  busy: 'cart' | 'buy' | null; error: Error | null; added: boolean;
  add: (toCart: boolean) => void;
}

export function usePurchase(id: string, product: Product | undefined): PurchaseState {
  const { me, can } = useSession();
  const client = useQueryClient();
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState<'cart' | 'buy' | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [added, setAdded] = useState(false);
  const available = product?.available_quantity ?? 0;
  const mayBuy = can('CART.MANAGE');
  const own = !!me && me.id === product?.seller_id;
  const canBuy = !!product && product.fixed_sale_enabled && mayBuy && !own && available > 0;
  const add = (toCart: boolean) => {
    if (!me) { go('login?next=' + encodeURIComponent('products/' + id)); return; }
    setBusy(toCart ? 'buy' : 'cart'); setError(null); setAdded(false);
    addToCart(client, id, qty)
      .then(() => client.invalidateQueries({ queryKey: checkoutKeys.cart }))
      .then(() => { if (toCart) go('cart'); else setAdded(true); })
      .catch((e: unknown) => setError(e as Error))
      .finally(() => setBusy(null));
  };
  return { me, mayBuy, own, canBuy, available, qty, setQty, subtotal: big(product?.price_amount) * BigInt(qty), busy, error, added, add };
}
