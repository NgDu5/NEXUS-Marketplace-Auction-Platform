import { joinableEvents, kindLabel, phaseLabel, slotsLeft } from '../model';
import type { AuctionEvent, EventQuota } from '../types';
import { time } from '../../../shared/lib/format';

export function EventPicker({ events, quota, value, onChange }: { events: readonly AuctionEvent[]; quota: readonly EventQuota[]; value: string; onChange: (id: string) => void }) {
  const open = joinableEvents(events);
  return <fieldset className="nx-label md:col-span-2"><legend className="mb-1.5">Phiên chung tham gia</legend>
    {open.length === 0 ? <p className="rounded-lg bg-surface-container p-3 font-body-sm text-body-sm text-on-surface-variant" role="status">Chưa có phiên chung nào còn nhận sản phẩm. Phiên thứ Tư và thứ Sáu được tạo tự động; quản trị viên có thể mở phiên thử nghiệm.</p>
      : <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">{open.map((e) => {
        const left = slotsLeft(quota, e.id);
        const full = left <= 0;
        return <li key={e.id}><label className={`flex items-start gap-3 rounded-lg border px-3 py-2 ${full ? 'opacity-60 cursor-not-allowed border-outline-variant/40' : 'cursor-pointer'} ${value === e.id ? 'border-primary bg-surface-container-high' : 'border-outline-variant/40'}`}>
          <input type="radio" name="auction-event" value={e.id} className="accent-primary mt-1" checked={value === e.id} disabled={full} onChange={() => { if (!full) onChange(e.id); }} />
          <span className="flex flex-col"><span className="font-label-md text-label-md">{kindLabel(e.kind)} · {phaseLabel(e.phase)}</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">{time(e.starts_at)} → {time(e.base_ends_at)}</span>
            <span className={`font-body-sm text-body-sm ${full ? 'text-error' : 'text-outline'}`}>Đã đăng {3 - left}/3 sản phẩm{full ? ' — hết suất' : ` · còn ${left} suất`}</span></span></label></li>;
      })}</ul>}
    <span className="font-body-sm text-body-sm text-outline">Giờ kết thúc của từng sản phẩm tính riêng: đặt giá trong 60 giây cuối sẽ cộng thêm 60 giây, không giới hạn số lần.</span>
  </fieldset>;
}
