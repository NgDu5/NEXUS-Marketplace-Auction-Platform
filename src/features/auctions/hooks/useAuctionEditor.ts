import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../../../shared/api/client';
import { auctionEffects, scheduleAuction, updateAuctionDraft } from '../api';
import { runCreate, type CreateResult } from '../createFlow';
import { defaultEventId } from '../model';
import type { AuctionCandidate, AuctionDraftBody, AuctionEvent, EventQuota, SellerAuction } from '../types';
import { AUCTION_CREATE_URL } from '../api';
import { go } from '../../../shared/lib/navigation';

export interface EditorProduct { title: string; sku_code: string; main_image_ref: string; available_quantity: number | string; description: string }

export const orderCandidates = (all: readonly AuctionCandidate[]) => [...all].sort((a, b) => Number(b.eligible) - Number(a.eligible));

export function useAuctionEditor({ userId, draft, candidates, initialProduct, events, quota }: { userId: string | undefined; draft: SellerAuction | undefined; candidates: readonly AuctionCandidate[]; initialProduct: string; events: readonly AuctionEvent[]; quota: readonly EventQuota[] }) {
  const client = useQueryClient();
  const eligible = candidates.filter((c) => c.eligible);
  const [chosen, setProductId] = useState(draft ? draft.product_id : initialProduct);
  const productId = chosen || eligible[0]?.product_id || '';
  const [pickedEvent, setEventId] = useState(draft?.event_id ?? '');
  const eventId = pickedEvent || defaultEventId(events, quota);
  const [price, setPrice] = useState(draft ? draft.starting_price : '100000');
  const [inc, setInc] = useState(draft ? draft.bid_increment : '10000');
  const [busy, setBusy] = useState<'draft' | 'schedule' | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const live = candidates.find((c) => c.product_id === productId);
  const product: EditorProduct | undefined = live ? { title: live.title, sku_code: live.sku_code, main_image_ref: live.main_image_ref, available_quantity: live.available_quantity, description: '' } : (draft ? { title: draft.product_title_snapshot, sku_code: draft.sku_snapshot, main_image_ref: draft.image_ref_snapshot, available_quantity: '—', description: draft.product_description_snapshot } : undefined);
  const refresh = () => Promise.all(auctionEffects.map((queryKey) => client.invalidateQueries({ queryKey })));
  const submit = async (schedule: boolean, id?: string) => {
    if (!userId) return;
    setBusy(schedule ? 'schedule' : 'draft'); setError(null);
    try {
      if (!eventId) throw new Error('Chọn một phiên chung còn nhận sản phẩm.');
      const body: AuctionDraftBody = { productId, eventId, startingPrice: price.replace(/\D/g, ''), increment: inc.replace(/\D/g, '') };
      let result: CreateResult;
      if (id) {
        await updateAuctionDraft(id, { eventId: body.eventId, startingPrice: body.startingPrice, increment: body.increment });
        result = schedule ? await scheduleAuction(id) : { id, status: 'DRAFT' };
      } else result = await runCreate(userId, { key: crypto.randomUUID(), url: AUCTION_CREATE_URL, body, createdAt: new Date().toISOString(), schedule });
      await refresh();
      go(result.status === 'DRAFT' ? 'seller/auctions' : 'auctions/' + result.id);
    } catch (e) {
      const draftId = (e as { draftId?: string }).draftId;
      setError(draftId && !(e instanceof ApiError && e.outcomeUnknown) ? new Error(`${(e as Error).message} Nháp đã được lưu — bạn có thể sửa và lên lịch lại trong danh sách phiên.`) : e as Error);
      await refresh();
    } finally { setBusy(null); }
  };
  return { eligible, productId, setProductId, eventId, setEventId, price, setPrice, inc, setInc, busy, error, product, submit };
}

export type AuctionEditor = ReturnType<typeof useAuctionEditor>;
