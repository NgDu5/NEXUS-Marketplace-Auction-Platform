import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { categoriesQuery } from '../api';
import { SavedSearchEditor } from '../components/SavedSearchEditor';
import { changeAlerts, formFiltersFromQuery, formFiltersFromSearch, removeSearch, savedSearchesQuery, savedSearchKey, searchPath, type SavedSearch } from '../savedSearches';
import { vnd } from '../../../shared/lib/format';
import { go } from '../../../shared/lib/navigation';
import { useRoute } from '../../../shared/lib/router';
import { ErrorMessage, QueryState } from '../../../shared/ui/Feedback';
import { Link } from '../../../shared/ui/Link';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

export function SavedSearchesPage() {
  const { query } = useRoute();
  const searches = useQuery(savedSearchesQuery());
  const categories = useQuery(categoriesQuery());
  const client = useQueryClient();
  const [editing, setEditing] = useState('');
  const [deleting, setDeleting] = useState('');
  const creating = query.get('create') === '1';
  const list = searches.data ?? [];
  const mutate = useMutation({
    mutationFn: async ({ item, remove }: { item: SavedSearch; remove?: boolean }) =>
      remove ? removeSearch(item.id) : changeAlerts(item.id, !item.alerts),
    onSuccess: async () => { await client.invalidateQueries({ queryKey: savedSearchKey }); setDeleting(''); },
  });

  return <div className="flex flex-col gap-5">
    <OpsHeader title="Tìm kiếm đã lưu" lead="Xem lại bộ lọc và chọn nhận thông báo khi có hiện vật mới phù hợp." />
    <div className="flex flex-wrap items-center gap-3">
      {!creating && <Link to="saved-searches?create=1" className="nx-btn min-h-11">Thêm tìm kiếm</Link>}
      <Link to="catalog" className="nx-btn-ghost min-h-11">Mở danh mục</Link>
    </div>
    <ErrorMessage error={categories.error} />
    {creating && <div className="rounded-xl border border-outline/20 bg-surface-container-low">
      <SavedSearchEditor key={query.toString()} filters={formFiltersFromQuery(query)} categories={categories.data ?? []} onDone={() => go('saved-searches')} />
    </div>}
    <ErrorMessage error={mutate.error} />
    <QueryState pending={searches.isPending} error={searches.error} empty={!creating && !list.length}
      emptyText="Bạn có thể thêm tìm kiếm ở đây hoặc lưu bộ lọc từ danh mục sản phẩm.">
      <ul className="divide-y divide-outline/20">
        {list.map((item) => {
          const filters = formFiltersFromSearch(item.filters);
          const category = categories.data?.find(({ id }) => id === filters.category)?.name;
          const price = filters.min && filters.max ? `${vnd(filters.min)} đến ${vnd(filters.max)}`
            : filters.min ? 'Từ ' + vnd(filters.min) : filters.max ? 'Đến ' + vnd(filters.max) : '';
          const summary = [filters.q && '“' + filters.q + '”', filters.maker, filters.period, category,
            price, filters.stock && 'Còn hàng'].filter(Boolean).join(' · ');
          const savingRow = mutate.isPending && mutate.variables?.item.id === item.id;
          return <li key={item.id} className="py-4">
            <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 space-y-1">
                <Link to={searchPath('catalog', filters)} className="break-words font-label-lg text-label-lg text-primary underline-offset-4 hover:underline">{item.name}</Link>
                {summary && <p className="break-words font-body-sm text-body-sm text-on-surface-variant">{summary}</p>}
                <p className="font-label-sm text-label-sm text-outline">{item.alerts ? 'Đang nhận thông báo' : 'Thông báo đã tạm dừng'}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" className="nx-btn-secondary min-h-11" disabled={mutate.isPending || editing === item.id}
                  onClick={() => mutate.mutate({ item })}>{savingRow && !mutate.variables?.remove ? 'Đang cập nhật…' : item.alerts ? 'Tạm dừng thông báo' : 'Bật thông báo'}</button>
                <button type="button" className="nx-btn-ghost min-h-11" disabled={savingRow}
                  onClick={() => { setDeleting(''); setEditing(editing === item.id ? '' : item.id); }}>Chỉnh sửa</button>
                <button type="button" className="nx-btn-ghost min-h-11" disabled={savingRow}
                  onClick={() => { setEditing(''); setDeleting(item.id); }}>Xóa</button>
              </div>
            </div>
            {editing === item.id && <div className="mt-4 rounded-xl border border-outline/20 bg-surface-container-low">
              <SavedSearchEditor item={item} filters={filters} categories={categories.data ?? []} onDone={() => setEditing('')} />
            </div>}
            {deleting === item.id && <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Xác nhận xóa tìm kiếm">
              <p className="font-body-sm text-body-sm">Xóa tìm kiếm này và dừng thông báo mới?</p>
              <button type="button" className="nx-btn-secondary min-h-11" disabled={mutate.isPending}
                onClick={() => mutate.mutate({ item, remove: true })}>{savingRow ? 'Đang xóa…' : 'Xác nhận xóa'}</button>
              <button type="button" className="nx-btn-ghost min-h-11" disabled={savingRow} onClick={() => setDeleting('')}>Giữ lại</button>
            </div>}
          </li>;
        })}
      </ul>
    </QueryState>
  </div>;
}
