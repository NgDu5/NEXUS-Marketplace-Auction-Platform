import { EventPicker } from './EventPicker';
import type { AuctionEvent, EventQuota } from '../types';
import { big } from '../../../shared/lib/format';

interface Params { events: readonly AuctionEvent[]; quota: readonly EventQuota[]; eventId: string; setEventId: (id: string) => void; price: string; setPrice: (v: string) => void; inc: string; setInc: (v: string) => void;
  reserve: string; setReserve: (v: string) => void; buyNow: string; setBuyNow: (v: string) => void; autoRelist: number; setAutoRelist: (n: number) => void }

export function EditorParamsSection({ events, quota, eventId, setEventId, price, setPrice, inc, setInc, reserve, setReserve, buyNow, setBuyNow, autoRelist, setAutoRelist }: Params) {
  return (
        <section className="rounded-xl bg-surface-container-low p-6"><h2 className="font-headline-sm text-headline-sm mb-4">Cấu hình phiên</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <EventPicker events={events} quota={quota} value={eventId} onChange={setEventId} />
            <label className="nx-label">Giá khởi điểm (VNĐ)<span className="relative"><input inputMode="numeric" value={new Intl.NumberFormat('vi-VN').format(big(price.replace(/\D/g, '') || '0'))} onChange={(e) => setPrice(e.target.value.replace(/\D/g, '').slice(0, 9))} className="nx-input h-14 font-headline-sm text-headline-sm text-primary pr-8" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-outline">₫</span></span><span className="font-body-sm text-body-sm text-outline">Tối thiểu 1.000 ₫</span></label>
            <label className="nx-label">Bước giá tối thiểu (VNĐ)<span className="relative"><input inputMode="numeric" value={new Intl.NumberFormat('vi-VN').format(big(inc.replace(/\D/g, '') || '0'))} onChange={(e) => setInc(e.target.value.replace(/\D/g, '').slice(0, 9))} className="nx-input h-14 font-headline-sm text-headline-sm pr-8" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-outline">₫</span></span><span className="font-body-sm text-body-sm text-outline">Mỗi lượt sau phải cao hơn ít nhất một bước</span></label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
            <MoneyField label="Giá sàn (không bắt buộc, được giữ kín)" hint="Nếu hết giờ mà giá cao nhất chưa đạt giá sàn thì không bán. Người mua chỉ thấy đã đạt hay chưa." value={reserve} onChange={setReserve} testId="reserve-price" />
            <MoneyField label="Giá mua ngay (không bắt buộc)" hint="Từ 130% giá khởi điểm. Người mua trả giá này thì phiên kết thúc ngay; nút biến mất khi đã có lượt đặt giá (hoặc khi giá chạm giá sàn)." value={buyNow} onChange={setBuyNow} testId="buy-now-price" />
            <label className="nx-label">Tự đăng lại nếu không bán được
              <select value={autoRelist} onChange={(e) => setAutoRelist(Number(e.target.value))} className="nx-input h-11" data-testid="auto-relist">
                <option value={0}>Không tự đăng lại</option><option value={1}>1 lần</option><option value={2}>2 lần (gói VIP trở lên)</option><option value={3}>3 lần (gói VIP trở lên)</option><option value={5}>5 lần (gói Pro)</option>
              </select>
              <span className="font-body-sm text-body-sm text-outline">Nếu không có ai đặt giá hoặc chưa đạt giá sàn, hệ thống đăng lại vào phiên chung kế tiếp.</span>
            </label>
          </div>
          <p className="mt-4 font-body-sm text-body-sm text-on-surface-variant">Luật giá: giá khởi điểm từ 50.000 ₫; bước giá theo mức giá (từ 10.000 ₫, tối đa 20% giá khởi điểm); mỗi lot không vượt hạn mức theo cấp người bán. Hoa hồng đấu giá 8% giá chốt (tối thiểu 5.000 ₫), áp dụng cho mọi gói.</p>
          </section>
  );
}

function MoneyField({ label, hint, value, onChange, testId }: { label: string; hint: string; value: string; onChange: (v: string) => void; testId: string }) {
  return <label className="nx-label">{label}<span className="relative"><input inputMode="numeric" value={value ? new Intl.NumberFormat('vi-VN').format(big(value.replace(/\D/g, '') || '0')) : ''} onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} placeholder="Để trống nếu không dùng" className="nx-input h-11 w-full tabular-nums pr-12" data-testid={testId} /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-outline">₫</span></span><span className="font-body-sm text-body-sm text-outline">{hint}</span></label>;
}
