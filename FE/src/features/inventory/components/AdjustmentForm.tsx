import type { Adjustment } from '../hooks/useAdjustment';
import type { Stock } from '../types';
import { ProductPicker } from './ProductPicker';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { ProductImage } from '../../../shared/ui/ProductImage';

const CHOICES = [
  ['down', 'Ghi giảm tồn kho', 'Hàng hư hỏng, bể vỡ hoặc thất lạc đã kiểm tra', 'text-error'],
  ['up', 'Nhập thêm hàng vào kho', 'Bổ sung hàng sẵn sàng để bán', 'text-tertiary'],
] as const;

export function AdjustmentForm({ list, id, p, images, adjustment }: { list: readonly Stock[]; id: string; p: Stock; images: Record<string, string | undefined>; adjustment: Adjustment }) {
  const { mode, setMode, qty, setQty, reason, setReason, busy, error, done, preview, submit } = adjustment;
  const { O, R, O2, blocked } = preview;
  return (
    <section className="xl:col-span-8 rounded-xl bg-surface-container-low p-6 flex flex-col gap-5">
      <h2 className="font-headline-md text-headline-md">Chọn sản phẩm và số lượng</h2>
      <ProductPicker list={list} value={id} base="seller/inventory/adjust" />
      <div className="rounded-lg bg-surface-container p-4 flex items-center gap-4"><ProductImage src={images[id]} alt="" className="w-20 h-20 rounded-lg object-cover" /><div className="flex-1 min-w-0"><p className="font-label-md text-label-md text-primary">{p.sku_code}</p><p className="font-headline-sm text-headline-sm line-clamp-2">{p.title}</p></div>
        <dl className="hidden sm:grid grid-cols-2 gap-x-6 text-right"><dt className="font-label-sm text-label-sm text-outline">Tồn thực tế</dt><dt className="font-label-sm text-label-sm text-outline">Đang giữ</dt><dd className="font-headline-sm text-headline-sm tabular-nums">{O}</dd><dd className="font-headline-sm text-headline-sm tabular-nums text-secondary">{R}</dd></dl></div>
      <fieldset><legend className="font-label-lg text-label-lg mb-2">Bạn muốn làm gì? *</legend><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {CHOICES.map(([k, t, d, c]) => <label key={k} className={`rounded-lg p-4 cursor-pointer border ${mode === k ? 'border-primary bg-surface-container-high' : 'border-outline-variant/40 bg-surface-container'}`}><input type="radio" name="mode" value={k} checked={mode === k} onChange={() => setMode(k)} className="accent-primary mr-2" /><span className={`font-label-lg text-label-lg ${c}`}>{t}</span><span className="block font-body-sm text-body-sm text-on-surface-variant mt-1 ml-6">{d}</span></label>)}</div></fieldset>
      <fieldset className="nx-label">
        <legend>Số lượng {mode === 'up' ? 'nhập thêm' : 'ghi giảm'} *</legend>
        <div className="flex items-center gap-2 max-w-xs mt-1">
          <button type="button" aria-label="Giảm số lượng" disabled={qty <= 1 || busy} onClick={() => setQty(qty - 1)} className="nx-btn-secondary size-11 shrink-0"><Icon name="remove" /></button>
          <input inputMode="numeric" value={qty} disabled={busy} onChange={(e) => setQty(Math.max(1, Math.min(1_000_000, Number(e.target.value.replace(/\D/g, '')) || 1)))} className="nx-input min-h-11 min-w-0 text-center tabular-nums" aria-label="Số lượng thay đổi" aria-describedby="stock-preview" />
          <button type="button" aria-label="Tăng số lượng" disabled={qty >= 1_000_000 || busy} onClick={() => setQty(qty + 1)} className="nx-btn-secondary size-11 shrink-0"><Icon name="add" /></button>
        </div>
        <p id="stock-preview" className={`mt-1 font-body-sm text-body-sm ${blocked ? 'text-error' : 'text-on-surface-variant'}`}>Tồn dự kiến nếu ghi: <strong className="tabular-nums">{O2}</strong>{blocked ? `, thấp hơn ${R} món đang được giữ` : ''}</p>
      </fieldset>
      <label className="nx-label">Lý do (bắt buộc, lưu vào lịch sử) *<textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} placeholder="Ví dụ: nhập lô nung tháng 10, hoặc bể vỡ khi trưng bày" className="nx-input" /></label>
      <ErrorMessage error={error} />{done && <Notice tone="ok">{done}</Notice>}
      <div className="flex flex-wrap items-center justify-end gap-3"><button type="button" onClick={() => void submit()} disabled={busy || blocked || !reason.trim()} className="nx-btn h-11"><Icon name={blocked ? 'lock' : 'task_alt'} className="text-[18px]" />{busy ? 'Đang ghi…' : 'Xác nhận điều chỉnh'}</button></div>
    </section>
  );
}
