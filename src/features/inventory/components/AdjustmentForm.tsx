import type { Adjustment } from '../hooks/useAdjustment';
import type { Stock } from '../types';
import { ProductPicker } from './ProductPicker';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';
import { ProductImage } from '../../../shared/ui/ProductImage';

export function AdjustmentForm({ list, id, p, images, adjustment }: { list: readonly Stock[]; id: string; p: Stock; images: Record<string, string | undefined>; adjustment: Adjustment }) {
  const { mode, setMode, qty, setQty, reason, setReason, busy, error, done, preview, submit } = adjustment;
  const { O, R, O2, blocked } = preview;
  return (
    <section className="xl:col-span-8 rounded-xl bg-surface-container-low p-6 flex flex-col gap-5">
      <h2 className="font-headline-md text-headline-md">Phiếu điều chỉnh</h2>
      <ProductPicker list={list} value={id} base="seller/inventory/adjust" />
      <div className="rounded-lg bg-surface-container p-4 flex items-center gap-4"><ProductImage src={images[id]} alt="" className="w-20 h-20 rounded-lg object-cover" /><div className="flex-1"><p className="font-label-sm text-label-sm text-primary">{p.sku_code}</p><p className="font-headline-sm text-headline-sm">{p.title}</p><p className="font-body-sm text-body-sm text-on-surface-variant">Phiên bản sản phẩm v{p.version}</p></div></div>
      <fieldset><legend className="font-label-lg text-label-lg mb-2">Loại nghiệp vụ điều phối *</legend><div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {([['down', 'Ghi giảm tồn kho', 'Hư hỏng / bể vỡ / thất lạc đã xác minh', 'text-error'], ['up', 'Nhập kho mới (intake)', 'Bổ sung hiện vật sẵn sàng chào bán', 'text-tertiary']] as const).map(([k, t, d, c]) => <label key={k} className={`rounded-lg p-4 cursor-pointer border ${mode === k ? 'border-primary bg-surface-container-high' : 'border-outline-variant/40 bg-surface-container'}`}><input type="radio" name="mode" value={k} checked={mode === k} onChange={() => setMode(k)} className="accent-primary mr-2" /><span className={`font-label-lg text-label-lg ${c}`}>{t}</span><span className="block font-body-sm text-body-sm text-on-surface-variant mt-1 ml-6">{d}</span></label>)}</div></fieldset>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3"><div className="rounded-lg bg-surface-container p-4"><p className="font-label-sm text-label-sm uppercase text-outline">Tồn vật lý (on-hand)</p><p className="font-headline-md text-headline-md">{O} <span className="font-label-sm text-label-sm text-outline">hiện vật</span></p></div><div className="rounded-lg bg-surface-container p-4"><p className="font-label-sm text-label-sm uppercase text-secondary">Đã cam kết giữ chỗ</p><p className="font-headline-md text-headline-md text-secondary">{R} <span className="font-label-sm text-label-sm text-outline">hiện vật</span></p></div>
        <label className="rounded-lg bg-surface-container p-4 flex flex-col gap-2"><span className="font-label-sm text-label-sm uppercase text-primary">Số lượng thay đổi</span><span className="flex items-center gap-2"><button type="button" aria-label="Giảm" onClick={() => setQty(Math.max(1, qty - 1))} className="w-8 h-8 rounded bg-surface-container-high"><Icon name="remove" /></button><input inputMode="numeric" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(1000000, Number(e.target.value.replace(/\D/g, '')) || 1)))} className="w-full h-10 text-center rounded bg-surface-container-lowest font-headline-sm text-headline-sm focus:outline-none focus:ring-1 focus:ring-primary" aria-label="Số lượng thay đổi" /><button type="button" aria-label="Tăng" onClick={() => setQty(qty + 1)} className="w-8 h-8 rounded bg-surface-container-high"><Icon name="add" /></button></span><span className={`font-label-sm text-label-sm ${blocked ? 'text-error' : 'text-tertiary'}`}>Tồn sau phiếu: {O2}{blocked ? ' (thấp hơn số đang giữ!)' : ''}</span></label></div>
      <label className="nx-label">Lý do ghi sổ bắt buộc *<textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} placeholder="Ví dụ: Nhập lô nung tháng 10 / Bể vỡ khi trưng bày" className="nx-input" /></label>
      <ErrorMessage error={error} />{done && <Notice tone="ok">{done}</Notice>}
      <div className="flex flex-wrap items-center justify-between gap-3"><span className="flex flex-wrap items-center gap-2"><button type="button" onClick={() => void submit()} disabled={busy || blocked || !reason.trim()} className="nx-btn h-12 uppercase tracking-wider"><Icon name={blocked ? 'lock' : 'task_alt'} className="text-[18px]" />{busy ? 'Đang ghi sổ…' : 'Xác nhận điều chỉnh'}</button></span></div>
    </section>
  );
}
