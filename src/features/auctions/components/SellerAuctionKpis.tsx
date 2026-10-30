export function SellerAuctionKpis({ live, scheduled, ended, won, noBids }: { live: number; scheduled: number; ended: number; won: number; noBids: number }) {
  return (
    <section className="grid grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
      <div className="rounded-xl bg-surface-container-low p-5"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Đang diễn ra</p><p className="font-headline-lg text-headline-lg text-primary">{String(live).padStart(2, '0')}</p><p className="font-label-sm text-label-sm text-tertiary">Mỗi sản phẩm tối đa 1 phiên mở</p></div>
      <div className="rounded-xl bg-surface-container-low p-5"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Đã lên lịch</p><p className="font-headline-lg text-headline-lg text-primary">{String(scheduled).padStart(2, '0')}</p><p className="font-label-sm text-label-sm text-on-surface-variant">Đã khóa giữ chỗ 1 đơn vị</p></div>
      <div className="rounded-xl bg-surface-container-low p-5"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Đã kết thúc</p><p className="font-headline-lg text-headline-lg text-primary">{ended}</p><p className="font-label-sm text-label-sm text-on-surface-variant">{won} có người thắng • {noBids} không lượt</p></div>
    </section>
  );
}
