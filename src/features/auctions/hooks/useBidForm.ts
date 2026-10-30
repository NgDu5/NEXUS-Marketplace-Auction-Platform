import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../../../shared/api/client';
import { auctionKeys, placeBid } from '../api';
import { nextMinimum } from '../model';
import type { AuctionDetail } from '../types';
import { big, vnd } from '../../../shared/lib/format';

export function useBidForm(auction: AuctionDetail, initial: string | undefined, confirmSheet: boolean, onSheetChange?: (open: boolean) => void) {
  const id = auction.id;
  const client = useQueryClient();
  const minimum = nextMinimum(auction);
  const [amount, setAmount] = useState<string>(initial && /^\d+$/.test(initial) ? initial : '');
  const [dirty, setDirty] = useState(!!initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [sheet, setSheetState] = useState<bigint | null>(null);
  const setSheet = (v: bigint | null) => { setSheetState(v); onSheetChange?.(v !== null); };
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const inFlight = useRef(false);
  const value = dirty ? big(amount) : minimum;
  const stale = dirty && value < minimum;
  const set = (v: bigint) => { setAmount(v.toString()); setDirty(true); setOk(null); };
  const send = async (bid: bigint) => {
    if (inFlight.current) return false;
    inFlight.current = true; setBusy(true); setError(null); setOk(null);
    try {
      const b = await placeBid(id, bid);
      setOk(`Đã ghi nhận lượt #${b.sequence_number} với ${vnd(b.amount)}.`); setDirty(false); setAmount('');
      await client.invalidateQueries({ queryKey: auctionKeys.detail(id) });
      return true;
    } catch (e) {
      setError(e instanceof ApiError && e.code === 'BID_TOO_LOW'
        ? new ApiError(409, e.code, `Đã có người trả cao hơn trước bạn. Giá tối thiểu mới là ${vnd(nextMinimum(client.getQueryData<AuctionDetail>(auctionKeys.detail(id)) ?? auction))}; giá bạn nhập được giữ nguyên để bạn quyết định.`, e.requestId)
        : e instanceof ApiError && e.code === 'BID_SUSPENDED'
          ? new ApiError(403, e.code, 'Bạn đang bị khóa đặt giá mới do quá hạn thanh toán nhiều lần. Bạn vẫn thanh toán được các đơn thắng cũ.', e.requestId)
        : e as Error);
      await client.invalidateQueries({ queryKey: auctionKeys.detail(id) });
      await client.invalidateQueries({ queryKey: ['reputation'] });
      return false;
    } finally { inFlight.current = false; setBusy(false); }
  };
  const submit = async () => { if (confirmSheet) { setError(null); setSheet(value); return; } await send(value); };
  return { id, minimum, amount, setAmount, dirty, setDirty, busy, error, setError, ok, setOk, sheet, setSheet, input, trigger, value, stale, set, send, submit };
}

export type BidFormState = ReturnType<typeof useBidForm>;
