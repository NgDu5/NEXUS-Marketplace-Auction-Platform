import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { catalogKeys } from '../../catalog/api';
import { adjustStock, inventoryKeys } from '../api';
import { previewAdjustment, type AdjustMode } from '../model';
import type { Stock } from '../types';

export function useAdjustment(id: string, p: Stock | undefined) {
  const client = useQueryClient();
  const [mode, setMode] = useState<AdjustMode>('up');
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const preview = previewAdjustment(p, mode, qty);
  const submit = async () => {
    setBusy(true); setError(null); setDone(null);
    try {
      await adjustStock(id, preview.delta, reason.trim());
      setDone(`Đã ghi phiếu ${preview.delta > 0 ? '+' : ''}${preview.delta} cho ${p?.sku_code ?? ''}.`); setReason('');
      await Promise.all([inventoryKeys.stock, inventoryKeys.movements(id), inventoryKeys.holds(id), catalogKeys.lists, catalogKeys.sellerProducts, catalogKeys.product(id)].map((queryKey) => client.invalidateQueries({ queryKey })));
    } catch (e) { setError(e as Error); } finally { setBusy(false); }
  };
  return { mode, setMode, qty, setQty, reason, setReason, busy, error, done, preview, submit };
}

export type Adjustment = ReturnType<typeof useAdjustment>;
