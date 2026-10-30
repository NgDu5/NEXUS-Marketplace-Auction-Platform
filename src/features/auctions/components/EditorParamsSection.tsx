import { EventPicker } from './EventPicker';
import type { AuctionEvent, EventQuota } from '../types';
import { big } from '../../../shared/lib/format';

interface Params { events: readonly AuctionEvent[]; quota: readonly EventQuota[]; eventId: string; setEventId: (id: string) => void; price: string; setPrice: (v: string) => void; inc: string; setInc: (v: string) => void }

export function EditorParamsSection({ events, quota, eventId, setEventId, price, setPrice, inc, setInc }: Params) {
  return (
        <section className="rounded-xl bg-surface-container-low p-6"><h2 className="font-headline-sm text-headline-sm mb-4">Cấu hình phiên</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <EventPicker events={events} quota={quota} value={eventId} onChange={setEventId} />
            <label className="nx-label">Giá khởi điểm (VNĐ)<span className="relative"><input inputMode="numeric" value={new Intl.NumberFormat('vi-VN').format(big(price.replace(/\D/g, '') || '0'))} onChange={(e) => setPrice(e.target.value.replace(/\D/g, '').slice(0, 9))} className="nx-input h-14 font-headline-sm text-headline-sm text-primary pr-8" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-outline">₫</span></span><span className="font-body-sm text-body-sm text-outline">Tối thiểu 1.000 ₫</span></label>
            <label className="nx-label">Bước giá tối thiểu (VNĐ)<span className="relative"><input inputMode="numeric" value={new Intl.NumberFormat('vi-VN').format(big(inc.replace(/\D/g, '') || '0'))} onChange={(e) => setInc(e.target.value.replace(/\D/g, '').slice(0, 9))} className="nx-input h-14 font-headline-sm text-headline-sm pr-8" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-outline">₫</span></span><span className="font-body-sm text-body-sm text-outline">Mỗi lượt sau phải cao hơn ít nhất một bước</span></label>
          </div>
          </section>
  );
}
