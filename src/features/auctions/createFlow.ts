import { ApiError } from '../../shared/api/client';
import { pending, runPending, type PendingOp } from '../../shared/api/pending';
import { AUCTION_PURPOSE, scheduleAuction } from './api';
import type { AuctionDraftBody, AuctionStatus } from './types';

export interface CreateOp extends PendingOp<AuctionDraftBody> { schedule: boolean; draftId?: string }

export const pendingCreate = (user: string) => (user ? pending.get<AuctionDraftBody>(user, AUCTION_PURPOSE) as CreateOp | null : null);

export interface CreateResult { id: string; status: AuctionStatus }

export async function runCreate(user: string, op: CreateOp): Promise<CreateResult> {
  let draftId = op.draftId;
  if (!draftId) {
    const created = await runPending<{ id: string }>(user, AUCTION_PURPOSE, op);
    draftId = created.id;
    if (op.schedule) pending.set<AuctionDraftBody>(user, AUCTION_PURPOSE, { ...op, draftId } as CreateOp);
  }
  if (!op.schedule) return { id: draftId, status: 'DRAFT' };
  try {
    const r = await scheduleAuction(draftId);
    pending.clear(user, AUCTION_PURPOSE);
    return r;
  } catch (e) {
    if (!(e instanceof ApiError) || !(e.outcomeUnknown || e.status >= 500)) pending.clear(user, AUCTION_PURPOSE);
    throw Object.assign(e as Error, { draftId });
  }
}
