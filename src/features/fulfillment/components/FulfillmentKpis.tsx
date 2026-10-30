export function FulfillmentKpis({ paid, preparing, shipping }: { paid: number; preparing: number; shipping: number }) {
  return (
    <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
      <div className="rounded-xl bg-surface-container-low p-5"><div className="flex justify-between font-label-sm text-label-sm uppercase"><span className="text-on-surface-variant">Đơn chờ chuẩn bị</span>{paid > 0 && <span className="px-1.5 rounded bg-primary/20 text-primary">Cần xử lý</span>}</div><p className="font-display-lg-mobile text-display-lg-mobile text-primary">{String(paid).padStart(2, '0')}</p><p className="font-body-sm text-body-sm text-on-surface-variant">Trạng thái: Đã thanh toán</p></div>
      <div className="rounded-xl bg-surface-container-low p-5"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Đang chuẩn bị</p><p className="font-display-lg-mobile text-display-lg-mobile">{String(preparing).padStart(2, '0')}</p><p className="font-body-sm text-body-sm text-on-surface-variant">Chờ vận đơn / bàn giao</p></div>
      <div className="rounded-xl bg-surface-container-low p-5"><p className="font-label-sm text-label-sm uppercase text-on-surface-variant">Đã bàn giao bưu tá</p><p className="font-display-lg-mobile text-display-lg-mobile">{String(shipping).padStart(2, '0')}</p><p className="font-body-sm text-body-sm text-tertiary">Theo sự kiện carrier có chữ ký</p></div>
      
    </section>
  );
}
