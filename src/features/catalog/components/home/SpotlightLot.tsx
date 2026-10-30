import { useState } from 'react';
import type { Auction } from '../../../auctions/types';
import { big, vnd } from '../../../../shared/lib/format';
import { go } from '../../../../shared/lib/navigation';
import { Countdown } from '../../../../shared/ui/Countdown';
import { QueryState } from '../../../../shared/ui/Feedback';
import { Icon } from '../../../../shared/ui/Icon';
import { Link } from '../../../../shared/ui/Link';
import { ProductImage } from '../../../../shared/ui/ProductImage';

export function SpotlightLot({ spotlight, lead, next, pending, error }: { spotlight: Auction | undefined; lead: string | null; next: bigint; pending: boolean; error: Error | null }) {
  const [draft, setDraft] = useState('');
  const amount = draft || next.toString();
  return (
    <section className="w-full py-10 bg-surface-container-low border-y border-surface-variant/40 relative" id="spotlight-lot">
      <div className="max-w-[1240px] mx-auto px-gutter-mobile md:px-gutter">
        <div className="flex items-center justify-between mb-6"><div><h2 className="font-headline-md text-headline-md md:font-headline-lg md:text-headline-lg text-on-surface mt-1">{spotlight ? `Phiên ${spotlight.status === 'ACTIVE' ? 'trực tiếp' : 'sắp mở'}: ${spotlight.product_title_snapshot}` : 'Chưa có phiên đang mở'}</h2></div>
        </div>
        <QueryState pending={pending} error={error} empty={!spotlight} emptyText={<>Hiện chưa có phiên đấu giá mở. <Link to="auctions" className="text-primary hover:underline">Xem tất cả phiên</Link></>}>
          {spotlight && <div className="bg-surface rounded-xl border border-surface-variant/80 overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 relative bg-surface-container-lowest flex items-center justify-center min-h-[300px] lg:min-h-[460px] p-6">
              <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2"><span className="px-3 py-1 rounded bg-primary/20 text-primary border border-primary/40 font-label-sm text-label-sm tracking-wider uppercase font-semibold flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />{spotlight.status === 'ACTIVE' ? 'Đang đấu giá trực tiếp' : 'Đã lên lịch'}</span><span className="px-3 py-1 rounded bg-secondary-container/60 text-secondary border border-secondary/30 font-label-sm text-label-sm tracking-wider uppercase font-semibold">Sắp kết thúc</span><span className="px-2.5 py-1 rounded bg-surface-dim/80 text-on-surface-variant border border-surface-variant/40 font-label-sm text-label-sm">{spotlight.condition_snapshot === 'USED' ? 'Đã qua sử dụng' : 'Mới'}</span></div>
              <ProductImage src={spotlight.image_ref_snapshot} alt={spotlight.product_title_snapshot} className="w-full max-h-[380px] object-contain rounded" />
            </div>
            <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between bg-surface-container-low/50 gap-5">
              <div className="flex items-start justify-between gap-4 border-b border-surface-variant/40 pb-4">
                <div><span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">Lô đấu giá</span><h3 className="font-headline-md text-headline-md text-on-surface mt-1">{spotlight.product_title_snapshot}</h3><div className="flex items-center gap-2 mt-2"><span className="font-body-sm text-body-sm text-on-surface-variant">Người bán:</span><span className="font-label-md text-label-md text-primary font-medium">{spotlight.seller_name}</span></div></div>
                <div className="text-right shrink-0"><span className="font-label-sm text-label-sm text-outline uppercase block">Thời gian còn lại</span><Countdown deadline={spotlight.ends_at} className="font-headline-sm text-headline-sm text-secondary tracking-wider font-semibold" /></div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-surface-container p-3 rounded"><span className="font-label-sm text-label-sm text-outline block">Giá mở điểm</span><span className="font-label-lg text-label-lg text-on-surface-variant mt-1 block">{vnd(spotlight.starting_price)}</span></div>
                <div className="bg-surface-container p-3 rounded"><span className="font-label-sm text-label-sm text-outline block">Bước giá tối thiểu</span><span className="font-label-lg text-label-lg text-on-surface-variant mt-1 block">+{vnd(spotlight.bid_increment)}</span></div>
                <div className="bg-surface-container p-3 rounded col-span-2"><span className="font-label-sm text-label-sm text-outline block">Cước vận chuyển khóa</span><div className="flex items-center justify-between mt-1"><span className="font-label-md text-label-md text-on-surface">{vnd(spotlight.shipping_fee_snapshot)} (mô phỏng)</span></div></div>
              </div>
              <div className="p-4 rounded-lg bg-surface-container border border-primary/30 flex items-center justify-between gap-3"><div><span className="font-label-sm text-label-sm text-primary uppercase tracking-wider font-semibold">{spotlight.highest_amount ? 'Giá dẫn đầu hiện tại' : 'Giá khởi điểm'}</span><p className="font-headline-lg text-headline-lg text-primary font-bold tracking-tight mt-0.5">{vnd(lead)}</p><span className="font-body-sm text-body-sm text-outline">Giá và người thắng do máy chủ quyết định</span></div><span className="px-2.5 py-1 rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">{spotlight.bid_count} lượt ra giá</span></div>
              <div className="flex flex-col gap-3">
                <div className="flex items-stretch gap-2">
                  <label className="relative flex-1"><span className="sr-only">Giá dự kiến (VNĐ)</span><span className="absolute left-3 top-1/2 -translate-y-1/2 text-outline font-label-md text-label-md">₫</span><input inputMode="numeric" value={new Intl.NumberFormat('vi-VN').format(big(amount))} onChange={(e) => setDraft(e.target.value.replace(/[^0-9]/g, '').slice(0, 9))} className="w-full bg-surface-container-high border border-surface-variant focus:border-primary rounded py-2.5 pl-8 pr-12 font-label-lg text-label-lg text-on-surface focus:outline-none" /><span className="absolute right-3 top-1/2 -translate-y-1/2 text-outline text-label-sm uppercase">VND</span></label>
                  {[100000n, 500000n].map((d) => <button key={String(d)} type="button" onClick={() => setDraft((big(amount) + d).toString())} className="px-3 bg-surface-container hover:bg-surface-container-high text-on-surface rounded font-label-md text-label-md border border-surface-variant">+{String(d / 1000n)}k</button>)}
                </div>
                  <button type="button" onClick={() => go(`auctions/${spotlight.id}?amount=${amount}`)} className="w-full h-12 rounded bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider font-bold hover:bg-primary-container transition-colors flex items-center justify-center gap-2"><Icon name="gavel" className="text-[20px]" />Vào phòng đấu trực tiếp</button>
              </div>
            </div>
          </div>}
        </QueryState>
      </div>
    </section>
  );
}
