import { attributeRows } from '../../model';
import type { Product } from '../../types';

export function ProductSpecs({ p, available }: { p: Product; available: number }) {
  return (
    <section className="bg-surface-container-low rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
      <Spec title="Thông số" rows={[['Danh mục', p.category_name], ...attributeRows(p.attributes), ['Khả dụng', `${available} đơn vị`]]} />
      <Spec title="Giao dịch" rows={[['Hình thức', p.sale_mode === 'AUCTION' ? 'Đấu giá' : p.auction_enabled ? 'Mua ngay · cho phép đấu giá' : 'Mua ngay'], ['Người bán', p.seller_name], ['Phiên bản niêm yết', 'v' + p.version]]} />
    </section>
  );
}

function Spec({ title, rows }: { title: string; rows: [string, string][] }) {
  return <div className="rounded-xl bg-surface-container p-5"><h3 className="font-headline-sm text-headline-sm mb-3">{title}</h3><dl className="divide-y divide-outline-variant/20">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-2.5 font-body-sm text-body-sm"><dt className="text-on-surface-variant">{k}</dt><dd className="text-on-surface text-right">{v}</dd></div>)}</dl></div>;
}
