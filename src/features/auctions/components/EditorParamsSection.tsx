import { EventPicker } from './EventPicker';
import type { AuctionEvent, EventQuota } from '../types';
import { big, vnd } from '../../../shared/lib/format';
import { HighPriceNotice } from '../../../shared/ui/HighPriceNotice';
import { isHighPrice } from '../../../shared/lib/price';
import { MAX_BUY_NOW_AMOUNT, MAX_MONEY_AMOUNT, MoneyInput } from '../../../shared/ui/MoneyInput';

interface Params { events: readonly AuctionEvent[]; quota: readonly EventQuota[]; eventId: string; setEventId: (id: string) => void; price: string; setPrice: (v: string) => void; inc: string; setInc: (v: string) => void;
  reserve: string; setReserve: (v: string) => void; buyNow: string; setBuyNow: (v: string) => void; autoRelist: number; setAutoRelist: (n: number) => void;
  /** The most relistings the seller's package allows; options above it are greyed out. */
  maxRelist?: number;
  /** Optional approved estimated value of the selected product for live price reference. */
  estimatedValue?: string | null;
}

const RELIST: [number, string][] = [[0, 'Không tự đăng lại'], [1, '1 lần'], [2, '2 lần (gói VIP trở lên)'], [3, '3 lần (gói VIP trở lên)'], [5, '5 lần (gói Pro)']];

export function EditorParamsSection({ events, quota, eventId, setEventId, price, setPrice, inc, setInc, reserve, setReserve, buyNow, setBuyNow, autoRelist, setAutoRelist, maxRelist, estimatedValue }: Params) {
  const start = big(price.replace(/\D/g, '') || '0');
  const quickBuyNowValue = (start * 130n + 99n) / 100n;
  const quickOverCap = quickBuyNowValue > BigInt(MAX_BUY_NOW_AMOUNT);
  const quickBuyNow = quickBuyNowValue.toString();
  const est = estimatedValue ? big(estimatedValue.replace(/\D/g, '') || '0') : 0n;
  const estMinStart = est > 0n ? ((est * 10n + 99n) / 100n > 50_000n ? (est * 10n + 99n) / 100n : 50_000n) : 0n;
  const estMaxStart = est > BigInt(MAX_MONEY_AMOUNT) ? BigInt(MAX_MONEY_AMOUNT) : est;
  const estMaxReserve = est > 0n ? ((est * 150n) / 100n > BigInt(MAX_MONEY_AMOUNT) ? BigInt(MAX_MONEY_AMOUNT) : (est * 150n) / 100n) : 0n;
  return (
        <section className="rounded-xl bg-surface-container-low p-6"><h2 className="font-headline-sm text-headline-sm mb-4">Cấu hình phiên</h2>
          {est > 0n && (
            <div className="mb-4 rounded-lg border border-primary/20 bg-surface-container px-4 py-2.5 flex flex-wrap items-center justify-between gap-2" data-testid="estimate-reference">
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                Giá trị ước tính sản phẩm: <strong className="text-primary tabular-nums">{vnd(est)}</strong>
              </span>
              <span className="font-label-sm text-label-sm text-outline tabular-nums">
                Khởi điểm hợp lệ: {vnd(estMinStart)} – {vnd(estMaxStart)} · Giá sàn tối đa: {vnd(estMaxReserve)}
              </span>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <EventPicker events={events} quota={quota} value={eventId} onChange={setEventId} />
            <MoneyField label="Giá khởi điểm (VNĐ)" hint="Từ 50.000 ₫ đến 100.000.000 ₫" value={price} onChange={setPrice} placeholder="Từ 50.000" inputClass="nx-input h-14 font-headline-sm text-headline-sm text-primary tabular-nums" testId="starting-price" />
            <MoneyField label="Bước giá tối thiểu (VNĐ)" hint="Mỗi lượt sau phải cao hơn ít nhất một bước" value={inc} onChange={setInc} placeholder="Từ 10.000" inputClass="nx-input h-14 font-headline-sm text-headline-sm tabular-nums" testId="bid-increment" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-5">
            <MoneyField label="Giá sàn (không bắt buộc, được giữ kín)" hint="Nếu hết giờ mà giá cao nhất chưa đạt giá sàn thì không bán. Người mua chỉ thấy đã đạt hay chưa." value={reserve} onChange={setReserve} testId="reserve-price" />
            <div className="flex flex-col gap-2">
              <MoneyField label="Giá mua ngay (không bắt buộc)" hint="Từ 130% giá khởi điểm đến tối đa 130.000.000 ₫, muốn cao hơn thì tự nhập. Người mua trả giá này thì phiên kết thúc ngay; nút biến mất khi đã có lượt đặt giá (hoặc khi giá chạm giá sàn)." value={buyNow} onChange={setBuyNow} maxAmount={MAX_BUY_NOW_AMOUNT} testId="buy-now-price" />
              <button type="button" className="nx-btn-secondary self-start min-h-10" disabled={start <= 0n || quickOverCap} onClick={() => setBuyNow(quickBuyNow)} data-testid="buy-now-130">
                {quickOverCap
                  ? `Điền sẵn 130% (vượt tối đa ${new Intl.NumberFormat('vi-VN').format(MAX_BUY_NOW_AMOUNT)} ₫)`
                  : `Điền sẵn 130%: ${new Intl.NumberFormat('vi-VN').format(quickBuyNowValue)} ₫`}
              </button>
            </div>
            <label className="nx-label">Tự đăng lại nếu không bán được
              <select value={autoRelist} onChange={(e) => setAutoRelist(Number(e.target.value))} className="nx-input h-11" data-testid="auto-relist">
                {RELIST.map(([times, label]) => <option key={times} value={times} disabled={maxRelist !== undefined && times > maxRelist}>{label}</option>)}
              </select>
              <span className="font-body-sm text-body-sm text-outline">Nếu không có ai đặt giá hoặc chưa đạt giá sàn, hệ thống đăng lại vào phiên chung kế tiếp.{maxRelist !== undefined && maxRelist < 5 ? ` Gói hiện tại của bạn: tối đa ${maxRelist} lần.` : ''}</span>
            </label>
          </div>
          {[price, reserve, buyNow].some(isHighPrice) && <HighPriceNotice className="mt-4" />}
          <p className="mt-4 font-body-sm text-body-sm text-on-surface-variant">Luật giá: giá khởi điểm từ 50.000 ₫ (tối đa 100.000.000 ₫); bước giá theo mức giá (từ 10.000 ₫, tối đa 20% giá khởi điểm); giá mua ngay từ 130% giá khởi điểm (tối đa 130.000.000 ₫); giá trị mỗi phiên không vượt hạn mức theo cấp người bán. Hoa hồng đấu giá 8% giá chốt (tối thiểu 5.000 ₫), áp dụng cho mọi gói.</p>
          </section>
  );
}

function MoneyField({
  label,
  hint,
  value,
  onChange,
  testId,
  maxAmount = MAX_MONEY_AMOUNT,
  placeholder = 'Để trống nếu không dùng',
  inputClass = 'nx-input h-11 w-full tabular-nums',
}: {
  label: string;
  hint: string;
  value: string;
  onChange: (v: string) => void;
  testId: string;
  maxAmount?: number;
  placeholder?: string;
  inputClass?: string;
}) {
  return (
    <label className="nx-label">
      {label}
      <MoneyInput value={value} onValue={onChange} maxAmount={maxAmount} unit="₫" placeholder={placeholder} className={inputClass} data-testid={testId} />
      <span className="font-body-sm text-body-sm text-outline">{hint}</span>
    </label>
  );
}
