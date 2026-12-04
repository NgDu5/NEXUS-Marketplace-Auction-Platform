import { useState } from 'react';
import type { Category } from '../types';
import { go } from '../../../shared/lib/navigation';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { Icon } from '../../../shared/ui/Icon';

type Facets = { min: string; max: string; maker: string; period: string };

export function CatalogFilters({ category, categories, onCategory, min, max, maker, period, onApply, inStock, onInStock }: {
  category: string; categories: readonly Category[]; onCategory: (id: string) => void;
  min: string; max: string; maker: string; period: string; onApply: (facets: Facets) => void;
  inStock: boolean; onInStock: (on: boolean) => void;
}) {
  const [lo, setLo] = useState(min);
  const [hi, setHi] = useState(max);
  const [makerText, setMaker] = useState(maker);
  const [periodText, setPeriod] = useState(period);
  const [expanded, setExpanded] = useState(false);
  const digits = (v: string) => v.replace(/\D/g, '');
  return (
      <aside className="xl:col-span-3 bg-surface-container-low rounded-xl shadow-sm">
        <button type="button" aria-expanded={expanded} aria-controls="catalog-filter-fields" onClick={() => setExpanded(!expanded)}
          className="flex min-h-11 w-full items-center gap-2 rounded-xl px-space-md text-left xl:hidden">
          <Icon name="tune" className="text-primary text-[20px]" /><span className="flex-1 font-medium">Bộ lọc</span>
          <Icon name={expanded ? 'expand_less' : 'expand_more'} />
        </button>
        <div id="catalog-filter-fields" className={`${expanded ? 'flex' : 'hidden'} flex-col gap-space-lg p-space-md xl:flex xl:p-space-lg`}>
        <div className="flex items-center justify-between">
          <h2 className="hidden font-headline-sm text-headline-sm xl:block">Bộ lọc</h2>
          <button type="button" onClick={() => { setLo(''); setHi(''); setMaker(''); setPeriod(''); go('catalog'); }} className="min-h-11 text-sm text-primary hover:underline">Xóa bộ lọc</button>
        </div>
        <div className="flex flex-col gap-space-xs"><span className="font-label-sm text-label-sm uppercase tracking-wider text-outline mb-1">Phân loại sản phẩm</span>
          {[{ id: '', name: 'Tất cả danh mục' }, ...categories.map((c) => ({ id: c.id, name: c.name }))].map((c) => <button key={c.id || 'all'} type="button" aria-pressed={category === c.id} onClick={() => onCategory(c.id)} className={category === c.id ? 'flex items-center justify-between w-full p-2 rounded-lg bg-surface-container text-primary font-label-md text-label-md text-left transition-colors' : 'flex items-center justify-between w-full p-2 rounded-lg hover:bg-surface-container/60 text-on-surface-variant font-label-md text-label-md text-left transition-colors'}><span className="flex items-center gap-2 pl-2">{category === c.id ? <Icon name="verified" className="text-[18px]" /> : <span className="w-1.5 h-1.5 rounded-full bg-outline" />}{c.name}</span></button>)}
        </div>
        <label className="flex cursor-pointer items-center gap-2.5 font-label-md text-label-md text-on-surface"><Checkbox checked={inStock} onChange={(e) => onInStock(e.target.checked)} testId="in-stock-facet" />Chỉ hiện sản phẩm còn hàng</label>
        <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); onApply({ min: digits(lo), max: digits(hi), maker: makerText.trim(), period: periodText.trim() }); setExpanded(false); }}>
          <label className="flex flex-col gap-1 font-label-md text-label-md">Nghệ nhân hoặc xưởng
            <input className="nx-input w-full min-h-11" value={makerText} onChange={(e) => setMaker(e.target.value)} maxLength={120} />
          </label>
          <label className="flex flex-col gap-1 font-label-md text-label-md">Thời kỳ hoặc năm
            <input className="nx-input w-full min-h-11" value={periodText} onChange={(e) => setPeriod(e.target.value)} maxLength={120} />
          </label>
          <fieldset className="min-w-0 space-y-1">
            <legend className="font-label-md text-label-md">Khoảng giá (₫)</legend>
            <div className="flex items-center gap-2"><input aria-label="Giá từ" inputMode="numeric" value={lo} onChange={(e) => setLo(e.target.value)} placeholder="Từ" className="nx-input min-h-11 min-w-0 w-full tabular-nums" /><span className="text-outline">–</span><input aria-label="Giá đến" inputMode="numeric" value={hi} onChange={(e) => setHi(e.target.value)} placeholder="Đến" className="nx-input min-h-11 min-w-0 w-full tabular-nums" /></div>
          </fieldset>
          <button type="submit" className="nx-btn-secondary min-h-11">Áp dụng</button>
        </form>
        </div>
      </aside>
  );
}
