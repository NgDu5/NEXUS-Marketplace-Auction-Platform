import { useState } from 'react';
import type { Category } from '../types';
import { go } from '../../../shared/lib/navigation';
import { Icon } from '../../../shared/ui/Icon';

export function CatalogFilters({ category, categories, onCategory, min, max, onPrice, inStock = false, onInStock }: { category: string; categories: readonly Category[]; onCategory: (id: string) => void; min: string; max: string; onPrice: (min: string, max: string) => void; inStock?: boolean; onInStock?: (on: boolean) => void }) {
  const [lo, setLo] = useState(min);
  const [hi, setHi] = useState(max);
  const digits = (v: string) => v.replace(/\D/g, '');
  return (
      <aside className="xl:col-span-3 flex flex-col gap-space-lg bg-surface-container-low p-space-lg rounded-xl shadow-sm">
        <div className="flex items-center justify-between pb-space-sm"><div className="flex items-center gap-2"><Icon name="tune" className="text-primary text-[20px]" /><span className="font-headline-sm text-headline-sm text-on-surface">Bộ lọc</span></div><button type="button" onClick={() => go('catalog')} className="font-label-sm text-label-sm text-primary uppercase hover:underline">Mặc định</button></div>
        <div className="flex flex-col gap-space-xs"><span className="font-label-sm text-label-sm uppercase tracking-wider text-outline mb-1">Phân loại sản phẩm</span>
          {[{ id: '', name: 'Tất cả danh mục' }, ...categories.map((c) => ({ id: c.id, name: c.name }))].map((c) => <button key={c.id || 'all'} type="button" aria-pressed={category === c.id} onClick={() => onCategory(c.id)} className={category === c.id ? 'flex items-center justify-between w-full p-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md text-left transition-colors' : 'flex items-center justify-between w-full p-2 rounded-lg hover:bg-surface-container/60 text-on-surface-variant font-label-md text-label-md text-left transition-colors'}><span className="flex items-center gap-2 pl-2">{category === c.id ? <Icon name="verified" className="text-[18px]" /> : <span className="w-1.5 h-1.5 rounded-full bg-outline" />}{c.name}</span></button>)}
        </div>
        {onInStock && <label className="flex items-center gap-2 font-label-md text-label-md text-on-surface"><input type="checkbox" checked={inStock} onChange={(e) => onInStock(e.target.checked)} data-testid="in-stock-facet" />Chỉ hiện sản phẩm còn hàng</label>}
        <form className="flex flex-col gap-space-xs" onSubmit={(e) => { e.preventDefault(); onPrice(digits(lo), digits(hi)); }}><span className="font-label-sm text-label-sm uppercase tracking-wider text-outline mb-1">Khoảng giá (VNĐ)</span>
          <div className="flex items-center gap-2"><input aria-label="Giá từ" inputMode="numeric" value={lo} onChange={(e) => setLo(e.target.value)} placeholder="Từ" className="nx-input h-10 w-full tabular-nums" /><span className="text-outline">–</span><input aria-label="Giá đến" inputMode="numeric" value={hi} onChange={(e) => setHi(e.target.value)} placeholder="Đến" className="nx-input h-10 w-full tabular-nums" /></div>
          <button type="submit" className="nx-btn-secondary h-10">Áp dụng</button></form>
      </aside>
  );
}
