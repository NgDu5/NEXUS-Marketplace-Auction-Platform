import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { availableCouponsQuery } from '../api';
import { couponValue } from '../couponText';
import { time, vnd } from '../../../shared/lib/format';
import { Icon } from '../../../shared/ui/Icon';

const KIND = { PERCENT: 'Giảm theo phần trăm', AMOUNT: 'Giảm tiền hàng', FREESHIP: 'Hỗ trợ phí vận chuyển' } as const;

/** Coupon box of the checkout: type a code or tap one of the buyer's coupons. One discount coupon and one free-shipping coupon at most; the quote says what they give. */
export function CouponPanel({ codes, setCodes, disabled, seller = '' }: { codes: readonly string[]; setCodes: (codes: string[]) => void; disabled: boolean; seller?: string }) {
  const list = useQuery(availableCouponsQuery(seller));
  const [text, setText] = useState('');
  const kindOf = (code: string) => list.data?.find((c) => c.code === code)?.kind;
  const add = (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code || codes.includes(code)) return;
    // a second coupon of the same family (platform, shop, free shipping) replaces the first, so the buyer never has to remove one before picking another
    const family = (c: string) => (kindOf(c) === 'FREESHIP' ? 'ship' : list.data?.find((o) => o.code === c)?.shop ? 'shop' : 'plat');
    const mine = list.data?.find((c) => c.code === code);
    const next = codes.filter((x) => !mine || family(x) !== (mine.kind === 'FREESHIP' ? 'ship' : mine.shop ? 'shop' : 'plat'));
    setCodes([...next, code].slice(-3)); setText('');
  };
  const offers = (list.data ?? []).filter((c) => !codes.includes(c.code));
  return <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4" aria-label="Mã giảm giá" data-testid="coupon-panel">
    <h2 className="font-headline-md text-headline-md flex items-center gap-2"><Icon name="sell" className="text-primary" />Mã giảm giá</h2>
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); add(text); }}>
      <label className="flex-1 nx-label"><span className="sr-only">Nhập mã giảm giá</span><input className="nx-input h-11 uppercase" value={text} onChange={(e) => setText(e.target.value)} placeholder="Nhập mã giảm giá" maxLength={32} disabled={disabled} /></label>
      <button type="submit" className="nx-btn-secondary h-11" disabled={disabled || !text.trim()}>Áp dụng</button>
    </form>
    {codes.length > 0 && <ul className="flex flex-wrap gap-2" aria-label="Mã đang dùng">{codes.map((c) => <li key={c} className="nx-chip bg-tertiary/10 text-tertiary border border-tertiary/30">{c}<button type="button" aria-label={`Bỏ mã ${c}`} disabled={disabled} onClick={() => setCodes(codes.filter((x) => x !== c))} className="ml-1 inline-flex"><Icon name="close" className="text-[14px]" /></button></li>)}</ul>}
    {offers.length > 0 && <div className="flex flex-col gap-2"><p className="font-label-md text-label-md text-on-surface-variant">Mã bạn có thể dùng</p>
      <ul className="flex flex-col gap-2">{offers.map((c) => <li key={c.code} className={`rounded-lg bg-surface-container p-3 flex items-center justify-between gap-3 ${c.unavailable_reason ? 'opacity-70' : ''}`} data-coupon={c.code} data-unavailable={!!c.unavailable_reason}>
        <div className="min-w-0"><p className="font-label-lg text-label-lg">{c.public_text ?? c.title} <span className="font-mono text-[12px] text-on-surface-variant">{c.code}</span>{c.shop && <span className="nx-chip ml-2">Của cửa hàng</span>}{c.new_buyer_only && <span className="nx-chip ml-2">Khách mới</span>}</p>
          {c.public_text
            ? <p className="font-body-sm text-body-sm text-on-surface-variant">{KIND[c.kind]}</p>
            : <p className="font-body-sm text-body-sm text-on-surface-variant">{KIND[c.kind]}: {couponValue(c)}{Number(c.min_order) > 0 ? ` · đơn từ ${vnd(c.min_order)}` : ''}{c.category_name ? ` · ${c.category_name}` : ''} · hết hạn {time(c.ends_at)}</p>}
          {c.unavailable_reason && <p className="font-body-sm text-body-sm text-error" data-testid="coupon-unavailable">Chưa dùng được: {c.unavailable_reason}</p>}</div>
        <button type="button" className="nx-btn-ghost shrink-0" disabled={disabled || !!c.unavailable_reason} onClick={() => add(c.code)}>Dùng</button></li>)}</ul></div>}
  </section>;
}
