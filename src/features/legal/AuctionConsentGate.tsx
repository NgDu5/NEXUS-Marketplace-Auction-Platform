import { useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, command } from '../../shared/api/client';
import { ErrorMessage } from '../../shared/ui/Feedback';
import { Icon } from '../../shared/ui/Icon';

interface Consents { version: string; accepted: string[] }

const consentsKey = ['me', 'consents'] as const;

/**
 * Before a first bid the buyer reads and accepts the auction rules; the server records it and refuses bids without it. Until the answer is known the
 * bid form is shown (the server is the judge), so a slow or failed look-up never hides it.
 */
export function AuctionConsentGate({ active, children }: { active: boolean; children: ReactNode }) {
  const client = useQueryClient();
  const [ticked, setTicked] = useState(false);
  const consents = useQuery({ queryKey: consentsKey, queryFn: () => api<Consents>('/me/consents'), enabled: active, staleTime: 60_000, retry: false });
  const accept = useMutation({
    mutationFn: () => command<Consents>('/me/consents', { document: 'AUCTION' }),
    onSuccess: (data) => client.setQueryData(consentsKey, data),
  });
  const missing = active && Array.isArray(consents.data?.accepted) && !consents.data.accepted.includes('AUCTION');
  if (!missing) return <>{children}</>;
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-primary/50 bg-surface-container p-4" data-testid="auction-consent">
      <p className="flex items-center gap-2 font-label-lg text-label-lg text-on-surface"><Icon name="gavel" className="text-[20px] text-primary" />Trước khi đặt giá lần đầu</p>
      <ul className="list-disc space-y-1 pl-5 font-body-sm text-body-sm text-on-surface-variant">
        <li>Giá đã đặt không rút lại được.</li>
        <li>Thắng phiên phải thanh toán trong hạn ghi trên đơn (phiên chung: 24 giờ).</li>
        <li>Không thanh toán bị trừ 10 điểm uy tín; 3 lần trong 30 ngày bị khóa đặt giá 7 ngày.</li>
      </ul>
      <label className="flex cursor-pointer items-start gap-2.5 font-body-sm text-body-sm text-on-surface">
        <input type="checkbox" className="mt-1 h-4 w-4 accent-[#c3a47b]" checked={ticked} onChange={(e) => setTicked(e.target.checked)} />
        <span>Tôi đã đọc và đồng ý <a href="#/policies/auction" target="_blank" rel="noreferrer" className="text-primary underline">Quy chế đấu giá</a>.</span>
      </label>
      <ErrorMessage error={accept.error} />
      <button type="button" className="nx-btn h-11" disabled={!ticked || accept.isPending} onClick={() => accept.mutate()}>{accept.isPending ? 'Đang ghi nhận…' : 'Đồng ý và đặt giá'}</button>
    </div>
  );
}
