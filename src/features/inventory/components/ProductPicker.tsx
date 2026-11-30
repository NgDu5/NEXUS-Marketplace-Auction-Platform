import { withQuery } from '../../../shared/lib/router';
import type { Stock } from '../types';
import { go } from '../../../shared/lib/navigation';

export function ProductPicker({ list, value, base }: { list: readonly Stock[]; value: string; base: string }) {
  return <label className="nx-label">Sản phẩm (SKU)
    <select value={value} onChange={(e) => go(withQuery(base, { product: e.target.value }))} className="nx-input min-h-11">
      {!value && <option value="" disabled>Chọn một sản phẩm</option>}
      {list.map((p) => <option key={p.id} value={p.id}>{p.sku_code} — {p.title}</option>)}
    </select>
  </label>;
}

