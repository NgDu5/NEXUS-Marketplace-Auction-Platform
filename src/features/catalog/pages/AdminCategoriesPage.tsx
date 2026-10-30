import { useQuery } from '@tanstack/react-query';
import { adminCategoriesQuery, catalogKeys, createCategory, updateCategory } from '../api';
import type { AdminCategory } from '../types';
import { ActionForm } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';

const refresh = [catalogKeys.adminCategories, catalogKeys.categories, catalogKeys.lists];

export function AdminCategoriesPage() {
  const q = useQuery(adminCategoriesQuery());
  const rows = q.data ?? [];
  return <>
    <OpsHeader title="Quản lý danh mục" lead="Danh mục không bị xóa, chỉ tắt. Sản phẩm thuộc danh mục đã tắt không còn hiển thị hay cho đặt mua." />
    <section className="rounded-xl bg-surface-container-low p-5 mb-6">
      <h2 className="font-headline-sm text-headline-sm mb-3">Thêm danh mục</h2>
      <ActionForm refresh={refresh} label="Thêm danh mục" icon="add" className="sm:flex-row sm:items-end" onSubmit={(b) => createCategory(b.code.toUpperCase(), b.name)} successText="Đã thêm danh mục.">
        <label className="nx-label">Mã (IN HOA, số, _)<input className="nx-input h-11 font-mono uppercase" name="code" required pattern="[A-Za-z][A-Za-z0-9_]{1,39}" /></label>
        <label className="nx-label">Tên hiển thị<input className="nx-input h-11" name="name" required minLength={2} maxLength={100} /></label>
      </ActionForm>
    </section>
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Chưa có danh mục.">
      <ul className="flex flex-col gap-3" data-testid="category-list">{rows.map((c) => <CategoryRow key={c.id + ':' + c.version} c={c} />)}</ul>
    </QueryState>
  </>;
}

function CategoryRow({ c }: { c: AdminCategory }) {
  const next = c.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  return <li className="rounded-xl bg-surface-container-low p-4 flex flex-col gap-2" data-code={c.code}>
    <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-primary">{c.code}</span><Badge value={c.status} label={c.status === 'ACTIVE' ? 'Đang bật' : 'Đã tắt'} /><span className="font-label-sm text-label-sm text-outline">{c.product_count} sản phẩm</span></div>
    <ActionForm refresh={refresh} label="Đổi tên" className="sm:flex-row sm:items-end" successText="Đã lưu." onSubmit={(b) => updateCategory(c, b.name, c.status)}>
      <label className="nx-label sm:flex-1">Tên<input className="nx-input h-10" name="name" defaultValue={c.name} required minLength={2} maxLength={100} /></label>
    </ActionForm>
    <ActionForm refresh={refresh} label={next === 'INACTIVE' ? 'Tắt danh mục' : 'Bật lại danh mục'} buttonClass="nx-btn-secondary self-start" successText="Đã cập nhật." onSubmit={() => updateCategory(c, c.name, next)}>{null}</ActionForm>
  </li>;
}
