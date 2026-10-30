import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { addressesQuery } from '../../identity/api';
import { runPending, type PendingOp } from '../../../shared/api/pending';
import { CHECKOUT_PURPOSE, CHECKOUT_URL, cartQuery, orderIdOf, requestQuote } from '../api';
import { cartLineBodies, cartSubtotal, isQuoteRejection, quoteSignature, sellerNameOf } from '../model';
import type { CheckoutBody, Quote } from '../types';
import { usePendingCheckout } from './usePendingCheckout';
import { useProductDetails } from './useProductDetails';
import { go } from '../../../shared/lib/navigation';

export function useCheckoutFlow() {
  const { me } = useSession();
  const cart = useQuery(cartQuery());
  const p = usePendingCheckout();
  const addresses = useQuery(addressesQuery());
  const usable = (addresses.data ?? []).filter((a) => a.is_active);
  const [chosen, setAddressId] = useState('');
  const addressId = usable.some((a) => a.id === chosen) ? chosen : (usable.find((a) => a.is_default) ?? usable[0])?.id ?? '';
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteFor, setQuoteFor] = useState('');
  const [busy, setBusy] = useState<'quote' | 'order' | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const items = cart.data ?? [];
  const lines = cartLineBodies(items);
  const signature = quoteSignature(lines, addressId);
  const validQuote = quote && quoteFor === signature ? quote : null;
  const subtotal = cartSubtotal(items);
  const getQuote = async () => {
    setBusy('quote'); setError(null);
    try { const q = await requestQuote({ items: lines, addressId }); setQuote(q); setQuoteFor(signature); }
    catch (e) { setError(e as Error); setQuote(null); } finally { setBusy(null); }
  };
  const placeOrder = async () => {
    if (!validQuote || !me) return;
    const op: PendingOp<CheckoutBody> = { key: crypto.randomUUID(), url: CHECKOUT_URL, body: { items: lines, addressId, quoteReference: validQuote.quoteReference }, createdAt: new Date().toISOString() };
    setBusy('order'); setError(null);
    try { const order = await runPending<unknown>(me.id, CHECKOUT_PURPOSE, op); go('orders/' + orderIdOf(order)); }
    catch (e) {
      setError(e as Error);
      if (isQuoteRejection(e)) setQuote(null);
    } finally { setBusy(null); p.refresh(); }
  };
  const details = useProductDetails(items);
  const sellerName = sellerNameOf(items, details, '—');
  return { me, cart, p, addresses, usable, addressId, setAddressId, quote, validQuote, busy, error, items, subtotal, getQuote, placeOrder, details, sellerName };
}

export type CheckoutFlow = ReturnType<typeof useCheckoutFlow>;
