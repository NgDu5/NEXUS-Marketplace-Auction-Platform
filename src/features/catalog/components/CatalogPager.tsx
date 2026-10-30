import { Icon } from '../../../shared/ui/Icon';

export function CatalogPager({ page, count, pageSize, onPage }: { page: number; count: number; pageSize: number; onPage: (page: number) => void }) {
  return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2">
            <button type="button" disabled={page === 0} onClick={() => onPage(page - 1)} className="inline-flex items-center gap-1 px-4 h-10 rounded-lg bg-surface-container-low text-on-surface-variant font-label-md text-label-md disabled:opacity-40"><Icon name="chevron_left" className="text-[16px]" />Trang trước</button>
            <span className="w-10 h-10 rounded-lg bg-primary text-on-primary flex items-center justify-center font-label-lg text-label-lg" aria-current="page">{page + 1}</span>
            <button type="button" disabled={count < pageSize} onClick={() => onPage(page + 1)} className="inline-flex items-center gap-1 px-4 h-10 rounded-lg bg-surface-container-low text-on-surface-variant font-label-md text-label-md disabled:opacity-40">Trang sau<Icon name="chevron_right" className="text-[16px]" /></button>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant text-center sm:text-right flex items-center gap-2"><Icon name="shield" className="text-primary text-[18px]" />Chứng từ giao dịch — không phải hóa đơn điện tử hợp pháp.</p>
        </div>
  );
}
