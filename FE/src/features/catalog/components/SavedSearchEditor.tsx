import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { inputFromForm, savedSearchKey, saveSearch, type SavedSearch, type SearchFormFilters } from '../savedSearches';
import type { Category } from '../types';
import { Checkbox } from '../../../shared/ui/Checkbox';
import { ErrorMessage } from '../../../shared/ui/Feedback';

export function SavedSearchEditor({ item, filters, categories, onDone }: {
  item?: SavedSearch; filters: SearchFormFilters; categories: readonly Category[]; onDone: () => void;
}) {
  const [draft, setDraft] = useState(filters);
  const [name, setName] = useState(item?.name ?? '');
  const [alerts, setAlerts] = useState(item?.alerts ?? true);
  const query = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => saveSearch(inputFromForm(name, draft, alerts), item?.id),
    onSuccess: async () => { await query.invalidateQueries({ queryKey: savedSearchKey }); onDone(); },
  });
  const set = (field: keyof SearchFormFilters, value: string | boolean) => setDraft((previous) => ({ ...previous, [field]: value }));
  const field = 'flex min-w-0 flex-col gap-1.5 font-label-md text-label-md';
  const input = 'nx-input w-full min-h-11';
  return <form aria-label={item ? 'Chỉnh tìm kiếm' : 'Lưu tìm kiếm'} className="grid gap-4 p-4 sm:p-5"
    onSubmit={(event) => { event.preventDefault(); mutation.mutate(); }}>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className={field}>Tên tìm kiếm<input className={input} value={name} onChange={(e) => setName(e.target.value)}
        maxLength={80} required placeholder="Ví dụ: Máy ảnh phim dưới 5 triệu" /></label>
      <label className={field}>Từ khóa<input className={input} value={draft.q} onChange={(e) => set('q', e.target.value)} maxLength={200} /></label>
      <label className={field}>Nghệ nhân hoặc xưởng<input className={input} value={draft.maker} onChange={(e) => set('maker', e.target.value)} maxLength={120} /></label>
      <label className={field}>Thời kỳ hoặc năm<input className={input} value={draft.period} onChange={(e) => set('period', e.target.value)} maxLength={120} /></label>
      <label className={field}>Danh mục
        <select className={input} value={draft.category} onChange={(e) => set('category', e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {draft.category && !categories.some(({ id }) => id === draft.category) && <option value={draft.category}>Danh mục hiện không hoạt động</option>}
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 self-end font-label-md text-label-md">
        <Checkbox checked={draft.stock} onChange={(e) => set('stock', e.target.checked)} /> Chỉ hiện sản phẩm còn hàng
      </label>
      <label className={field}>Giá từ (₫)<input className={input} value={draft.min} onChange={(e) => set('min', e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={16} /></label>
      <label className={field}>Giá đến (₫)<input className={input} value={draft.max} onChange={(e) => set('max', e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={16} /></label>
    </div>
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-label-md text-label-md">
      <Checkbox checked={alerts} onChange={(e) => setAlerts(e.target.checked)} /> Báo trong ứng dụng khi có hiện vật mới
    </label>
    <ErrorMessage error={mutation.error} />
    <div className="flex flex-wrap gap-3">
      <button type="submit" className="nx-btn min-h-11" disabled={mutation.isPending}>{mutation.isPending ? 'Đang lưu…' : 'Lưu tìm kiếm'}</button>
      <button type="button" className="nx-btn-ghost min-h-11" disabled={mutation.isPending} onClick={onDone}>Đóng</button>
    </div>
  </form>;
}
