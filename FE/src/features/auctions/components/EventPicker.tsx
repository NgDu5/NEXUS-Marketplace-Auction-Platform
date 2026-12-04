import { useState } from 'react';
import { eventLabel, eventWindow, joinableEvents, phaseLabel, slotsLeft } from '../model';
import type { AuctionEvent, EventQuota } from '../types';
import { Icon } from '../../../shared/ui/Icon';

const INITIAL_VISIBLE = 4;

export function EventPicker({ events, quota, value, onChange }: { events: readonly AuctionEvent[]; quota: readonly EventQuota[]; value: string; onChange: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const open = joinableEvents(events);
  const visible = expanded ? open : open.slice(0, INITIAL_VISIBLE);
  const hasMore = open.length > INITIAL_VISIBLE;
  return <fieldset className="nx-label md:col-span-2"><legend className="mb-1.5">Phiên chung tham gia</legend>
    {open.length === 0 ? <p className="rounded-lg bg-surface-container p-3 font-body-sm text-body-sm text-on-surface-variant" role="status">Chưa có phiên chung nào còn nhận sản phẩm. Phiên thứ Tư và thứ Sáu được tạo tự động.</p>
      : <>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">{visible.map((e) => {
          const item = quota.find((q) => q.event_id === e.id);
          const limit = item?.limit ?? 3;
          const left = item?.remaining ?? slotsLeft(quota, e.id, limit);
          const used = item ? item.used : Math.max(0, limit - left);
          const full = left <= 0;
          return <li key={e.id}><label className={`flex items-start gap-3 rounded-lg border px-3 py-2 ${full ? 'opacity-60 cursor-not-allowed border-outline-variant/40' : 'cursor-pointer'} ${value === e.id ? 'border-primary bg-surface-container-high' : 'border-outline-variant/40'}`}>
            <input type="radio" name="auction-event" value={e.id} className="accent-primary mt-1" checked={value === e.id} disabled={full} onChange={() => { if (!full) onChange(e.id); }} />
            <span className="flex flex-col"><span className="font-label-md text-label-md">{eventLabel(e)} · {phaseLabel(e.phase)}</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">{eventWindow(e)}</span>
              <span className={`font-body-sm text-body-sm ${full ? 'text-error' : 'text-outline'}`}>Đã đăng {used}/{limit} sản phẩm{full ? ' — hết suất' : ` · còn ${left} suất`}</span></span></label></li>;
        })}</ul>
        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            data-testid="toggle-events"
            className="nx-btn-ghost self-start mt-1"
          >
            <Icon name={expanded ? 'expand_less' : 'expand_more'} className="text-[18px]" />
            {expanded ? `Thu gọn (chỉ hiện ${INITIAL_VISIBLE} phiên đầu)` : `Xem đầy đủ (${open.length} phiên)`}
          </button>
        )}
      </>}
    <span className="font-body-sm text-body-sm text-outline">Giờ kết thúc của từng sản phẩm tính riêng: đặt giá trong 60 giây cuối sẽ cộng thêm 60 giây, không giới hạn số lần.</span>
  </fieldset>;
}
