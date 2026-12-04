import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminCouponsKeys, editDraftCoupon, publishCoupon, saveCoupon, suggestCouponCode, type AdminCoupon } from '../api';
import { emptyForm, formOf, validate, vnd, type CouponFormValues, type CouponKind } from '../couponForm';
import { CouponPreviewPanel } from './CouponPreviewPanel';
import { categoriesQuery, sellerProductsQuery } from '../../catalog/api';
import { useAction } from '../../../shared/hooks/useAction';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { ErrorMessage, Notice } from '../../../shared/ui/Feedback';

/** The same value after `ms` of quiet: the preview is asked once the maker stops typing. */
function useQuiet<T>(value: T, ms: number): T {
  const [quiet, setQuiet] = useState(value);
  useEffect(() => { const t = setTimeout(() => setQuiet(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return quiet;
}

const KIND_LABEL: Record<CouponKind, string> = { PERCENT: 'Giảm theo phần trăm', AMOUNT: 'Giảm số tiền cố định', FREESHIP: 'Hỗ trợ phí vận chuyển' };

/** The red star of a required field. The word "bắt buộc" is there for a screen reader, which does not read the star. */
const Star = () => <><span className="text-error" aria-hidden="true"> *</span><span className="sr-only"> (bắt buộc)</span></>;

/**
 * Writes a discount campaign: a draft to keep working on, or published at once. The code is made for the maker (in the style of the shop) unless they choose their own. Every field says what is wrong as it is typed,
 * and the preview beside the form shows what a buyer will read and what the campaign can cost before anything is published. A campaign runs by whole days (Vietnam time): from the first minute of its first day
 * to the last minute of its last day. The fields marked with a red star must be filled in; for the minimum order, 0 means "no minimum".
 */
export function CouponEditor({ shop, editing, onDone }: { shop: boolean; editing: AdminCoupon | null; onDone: (saved?: string) => void }) {
  const categories = useQuery(categoriesQuery());
  const products = useQuery(sellerProductsQuery(shop));
  const action = useAction([shop ? adminCouponsKeys.shop : adminCouponsKeys.list]);
  const [v, setV] = useState<CouponFormValues>(() => (editing ? formOf(editing) : emptyForm()));
  const [own, setOwn] = useState(!!editing);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);
  const suggestion = useQuery({ queryKey: ['coupon-suggest', shop], queryFn: () => suggestCouponCode(shop), enabled: !own, staleTime: Infinity, gcTime: 0 });
  const code = own ? v.code : (suggestion.data?.code ?? '');
  const set = <K extends keyof CouponFormValues>(key: K, value: CouponFormValues[K]) => { setV((cur) => ({ ...cur, [key]: value })); setSeen((cur) => new Set(cur).add(key)); };
  const checked = useMemo(() => validate({ ...v, code }, shop), [v, code, shop]);
  const preview = useQuiet(checked.body ? JSON.stringify(checked.body) : '', 450);
  const shown = (key: keyof CouponFormValues) => (submitted || seen.has(key) ? checked.errors[key] : undefined);
  const field = (key: keyof CouponFormValues, label: string, props: React.InputHTMLAttributes<HTMLInputElement> & { required?: boolean } = {}) => <label className="nx-label"><span>{label}{props.required && <Star />}</span>
    <input className="nx-input h-11" aria-invalid={!!shown(key)} aria-describedby={'err-' + key} value={String(v[key])} onChange={(e) => set(key, e.target.value as never)} {...props} />
    {shown(key) && <span id={'err-' + key} className="font-body-sm text-body-sm text-error" role="alert">{shown(key)}</span>}
  </label>;

  const run = (draft: boolean) => {
    setSubmitted(true);
    if (!checked.body) return;
    const body = { ...checked.body, draft };
    action.mutate(async () => {
      const saved = editing ? await editDraftCoupon(shop, editing.id, body) : await saveCoupon(shop, body);
      if (editing && !draft) await publishCoupon(shop, saved.id);
      // the editor closes at once, so what happened is said by the page that opened it
      onDone(draft ? 'Đã lưu bản nháp.' : editing ? 'Đã lưu và phát hành chiến dịch.' : 'Đã tạo chiến dịch.');
      return saved;
    });
  };

  return <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6 mb-6" data-testid="coupon-editor">
    <form noValidate onSubmit={(e) => { e.preventDefault(); run(false); }} className="rounded-xl bg-surface-container-low p-5 grid grid-cols-1 md:grid-cols-2 gap-4" aria-label={editing ? 'Sửa chiến dịch nháp' : 'Tạo chiến dịch mới'}>
      <h2 className="font-headline-sm text-headline-sm md:col-span-2">{editing ? 'Sửa chiến dịch nháp ' + editing.code : 'Tạo chiến dịch giảm giá mới'}</h2>
      <p className="md:col-span-2 font-body-sm text-body-sm text-on-surface-variant">Các ô có dấu <span className="text-error">*</span> là bắt buộc.</p>
      <div className="md:col-span-2 flex flex-col gap-2">
        <label className="nx-label">Mã giảm giá khách nhập
          {own
            ? <input className="nx-input h-11 uppercase" aria-invalid={!!shown('code')} value={v.code} onChange={(e) => set('code', e.target.value)} maxLength={32} placeholder="Ví dụ CHAOBAN" />
            : <input className="nx-input h-11 font-mono" readOnly value={code} aria-label="Mã gợi ý" />}
        </label>
        {shown('code') && <span className="font-body-sm text-body-sm text-error" role="alert">{shown('code')}</span>}
        <label className="inline-flex cursor-pointer items-center gap-2.5 font-body-sm text-body-sm"><Checkbox checked={own} onChange={(e) => { setOwn(e.target.checked); if (e.target.checked && !v.code) set('code', code); }} />Tự đặt mã (chỉ đổi được khi còn là bản nháp)</label>
      </div>
      <label className="nx-label md:col-span-2"><span>Tên chiến dịch<Star /></span>
        <input className="nx-input h-11" aria-invalid={!!shown('title')} value={v.title} onChange={(e) => set('title', e.target.value)} maxLength={120} placeholder="Chỉ bạn thấy tên này, ví dụ: Khuyến mãi cuối tháng 11" />
        <span className="font-body-sm text-body-sm text-on-surface-variant">Người mua không đọc tên này. Họ đọc phần điều kiện được viết từ cấu hình bên dưới.</span>
        {shown('title') && <span className="font-body-sm text-body-sm text-error" role="alert">{shown('title')}</span>}
      </label>
      <label className="nx-label"><span>Loại chiến dịch<Star /></span>
        <select className="nx-input h-11" value={v.kind} onChange={(e) => set('kind', e.target.value as CouponKind)}>{(Object.keys(KIND_LABEL) as CouponKind[]).map((k) => <option key={k} value={k}>{KIND_LABEL[k]}</option>)}</select>
      </label>
      {v.kind === 'PERCENT' && field('percent', 'Phần trăm giảm (%)', { inputMode: 'decimal', required: true, placeholder: shop ? '10 (tối đa 50)' : '10' })}
      {v.kind === 'AMOUNT' && field('amount', 'Số tiền giảm (₫)', { inputMode: 'numeric', required: true, placeholder: shop ? 'Từ 1.000 đến 5.000.000' : 'Từ 1.000 đến 100.000.000' })}
      {v.kind !== 'AMOUNT' && field('maxDiscount', v.kind === 'FREESHIP' ? 'Giảm phí vận chuyển tối đa (₫)' : 'Giảm tối đa mỗi đơn (₫)', { inputMode: 'numeric', required: true, placeholder: v.kind === 'FREESHIP' ? 'Ví dụ 20.000' : 'Ví dụ 50.000' })}
      {field('minOrder', 'Đơn tối thiểu (₫, tiền hàng)', { inputMode: 'numeric', required: true, placeholder: 'Nhập 0 nếu không yêu cầu' })}
      <label className="nx-label">Chỉ cho danh mục
        <select className="nx-input h-11" value={v.categoryId} onChange={(e) => set('categoryId', e.target.value)} disabled={!!v.productId}><option value="">Mọi danh mục</option>{(categories.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      </label>
      {shop && v.kind !== 'FREESHIP' && <label className="nx-label">Áp dụng cho
        <select className="nx-input h-11" value={v.productId} onChange={(e) => set('productId', e.target.value)} disabled={!!v.categoryId} aria-describedby="err-productId">
          <option value="">Toàn bộ cửa hàng</option>
          {(products.data ?? []).map((p) => <option key={p.id} value={p.id}>{p.title} ({p.sku_code})</option>)}
        </select>
        <span className="font-body-sm text-body-sm text-on-surface-variant">Chọn một sản phẩm để chiến dịch chỉ giảm giá cho sản phẩm đó.</span>
        {shown('productId') && <span id="err-productId" className="font-body-sm text-body-sm text-error" role="alert">{shown('productId')}</span>}
      </label>}
      {!shop && <label className="nx-label">Tặng tự động
        <select className="nx-input h-11" value={v.grantOn} onChange={(e) => set('grantOn', e.target.value)}><option value="">Không (nhập mã khi đặt đơn)</option><option value="SIGNUP">Cho người mới đăng ký</option><option value="FIRST_ORDER">Khi hoàn tất đơn đầu tiên</option></select>
      </label>}
      <label className="nx-label md:col-span-2 cursor-pointer flex-row items-start gap-2.5"><Checkbox className="mt-0.5" checked={v.newBuyerOnly} onChange={(e) => set('newBuyerOnly', e.target.checked)} disabled={!shop && !!v.grantOn} />
        <span>Chỉ dành cho khách mới<span className="block font-body-sm text-body-sm text-on-surface-variant">Khách chưa có đơn nào (không tính đơn đã hủy) {shop ? 'ở cửa hàng này' : 'trên toàn sàn'}. Hệ thống kiểm tra khi đặt hàng.</span></span></label>
      {shown('newBuyerOnly') && <span className="md:col-span-2 font-body-sm text-body-sm text-error" role="alert">{shown('newBuyerOnly')}</span>}
      <label className="nx-label"><span>Ngày bắt đầu<Star /></span><input className="nx-input h-11" type="date" value={v.startsAt} max={v.endsAt || undefined} onChange={(e) => set('startsAt', e.target.value)} aria-invalid={!!shown('startsAt')} />
        <span className="font-body-sm text-body-sm text-on-surface-variant">Chạy từ 0 giờ của ngày này (giờ Việt Nam).</span>
        {shown('startsAt') && <span className="font-body-sm text-body-sm text-error" role="alert">{shown('startsAt')}</span>}</label>
      <label className="nx-label"><span>Ngày kết thúc<Star /></span><input className="nx-input h-11" type="date" value={v.endsAt} min={v.startsAt || undefined} onChange={(e) => set('endsAt', e.target.value)} aria-invalid={!!shown('endsAt')} />
        <span className="font-body-sm text-body-sm text-on-surface-variant">Chạy hết ngày này, đến 23 giờ 59 phút.</span>
        {shown('endsAt') && <span className="font-body-sm text-body-sm text-error" role="alert">{shown('endsAt')}</span>}</label>
      {field('totalLimit', 'Tổng lượt dùng', { inputMode: 'numeric', placeholder: 'Bỏ trống nếu không giới hạn' })}
      {field('perUserLimit', 'Lượt tối đa mỗi người (1 đến 100)', { inputMode: 'numeric', required: true })}
      <div className="md:col-span-2 flex flex-col gap-3">
        <ErrorMessage error={action.error} />
        {action.isSuccess && <Notice tone="ok">{editing ? 'Đã lưu.' : 'Đã tạo chiến dịch.'}</Notice>}
        {submitted && !checked.body && <Notice tone="warn">Sửa các ô đang báo lỗi rồi thử lại.</Notice>}
        <div className="flex flex-wrap justify-end gap-2">
          {editing && <button type="button" className="nx-btn-ghost" onClick={() => onDone()}>Hủy sửa</button>}
          <button type="button" className="nx-btn-secondary" disabled={action.isPending} onClick={() => run(true)}>{action.isPending ? 'Đang lưu…' : 'Lưu nháp'}</button>
          <button type="submit" className="nx-btn" disabled={action.isPending}>{action.isPending ? 'Đang lưu…' : 'Phát hành ngay'}</button>
        </div>
      </div>
    </form>
    <CouponPreviewPanel body={preview ? (JSON.parse(preview) as Record<string, unknown>) : null} shop={shop} limit={shop ? vnd(5_000_000) : null} />
  </div>;
}
