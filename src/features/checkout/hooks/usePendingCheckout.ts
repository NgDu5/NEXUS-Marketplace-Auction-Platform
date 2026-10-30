import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from '../../identity/hooks/useSession';
import { pending, runPending } from '../../../shared/api/pending';
import { CHECKOUT_PURPOSE, orderIdOf } from '../api';
import type { CheckoutBody } from '../types';
import { go } from '../../../shared/lib/navigation';

export function usePendingCheckout() {
  const { me } = useSession();
  const user = me?.id ?? '';
  const [op, setOp] = useState(() => (user ? pending.get<CheckoutBody>(user, CHECKOUT_PURPOSE) : null));
  const [state, setState] = useState<'idle' | 'checking' | 'error'>('idle');
  const [error, setError] = useState<Error | null>(null);
  const client = useQueryClient();
  const recover = async () => {
    const current = pending.get<CheckoutBody>(user, CHECKOUT_PURPOSE);
    if (!current) { setOp(null); return; }
    setState('checking'); setError(null);
    try {
      const order = await runPending<unknown>(user, CHECKOUT_PURPOSE, current);
      await client.invalidateQueries();
      go('orders/' + orderIdOf(order) + '?recovered=1');
    } catch (e) { setError(e as Error); setState('error'); setOp(pending.get<CheckoutBody>(user, CHECKOUT_PURPOSE)); }
  };
  const discard = () => { pending.clear(user, CHECKOUT_PURPOSE); setOp(null); setError(null); setState('idle'); };
  const refresh = () => setOp(user ? pending.get<CheckoutBody>(user, CHECKOUT_PURPOSE) : null);
  return { op, state, error, recover, discard, refresh, user };
}

export type PendingCheckout = ReturnType<typeof usePendingCheckout>;
