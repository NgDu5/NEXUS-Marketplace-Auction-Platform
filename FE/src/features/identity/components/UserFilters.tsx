import type { UserTab } from '../model';
import { Icon } from '../../../shared/ui/Icon';

const TABS: [UserTab, string][] = [['all', 'Tất cả'], ['BUYER', 'Người mua'], ['SELLER', 'Người bán'], ['SUPPORT', 'Hỗ trợ'], ['ADMIN', 'Quản trị'], ['DISABLED', 'Bị khóa']];

export function UserFilters({ q, setQ, tab, setTab, counts }: { q: string; setQ: (q: string) => void; tab: UserTab; setTab: (tab: UserTab) => void; counts: Record<UserTab, number> }) {
  const tabs = TABS;
  return (
    <section className="rounded-xl bg-surface-container-low p-4 mb-4 flex flex-col gap-3" aria-label="Bộ lọc người dùng">
      <div className="flex flex-col lg:flex-row gap-3 lg:items-center">
        <label className="relative flex-1"><span className="sr-only">Tìm người dùng</span><Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên hoặc email…" className="nx-input pl-10 h-11" /></label>
        <div role="group" aria-label="Nhóm tài khoản" className="flex flex-wrap gap-2">{tabs.map(([k, label]) => <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)} className={`px-4 h-10 rounded-lg font-label-md text-label-md ${tab === k ? 'bg-primary text-on-primary' : 'bg-surface-container hover:bg-surface-container-high text-on-surface-variant'}`}>{label} ({counts[k]})</button>)}</div>
      </div>
    </section>
  );
}
