import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditQuery } from '../api';
import { AuditChangePanel } from '../components/AuditChangePanel';
import { AuditFilters } from '../components/AuditFilters';
import { AuditTimeline } from '../components/AuditTimeline';
import { AUDIT_PAGE_SIZE, auditSearchParams, defaultAuditFilters, type AuditFiltersValue } from '../model';
import { QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader } from '../../../shared/ui/OpsHeader';
import { Pager } from '../../../shared/ui/Pager';

export function AuditPage() {
  const [view, setView] = useState(() => ({ filters: defaultAuditFilters, now: Date.now(), page: 0 }));
  const [pick, setPick] = useState<string | null>(null);
  const search = auditSearchParams(view.filters, view.now, view.page).toString();
  const audit = useQuery(auditQuery({ search }));
  const list = audit.data ?? [];
  const selected = list.find((entry) => entry.id === pick) ?? (pick === null ? list[0] : undefined);

  const apply = (filters: AuditFiltersValue) => {
    setPick(null);
    setView({ filters, now: Date.now(), page: 0 });
  };
  const turnPage = (page: number) => {
    setPick(null);
    setView((value) => ({ ...value, page }));
  };

  return <>
    <OpsHeader title="Nhật ký kiểm toán" lead="Tra cứu thao tác, người thực hiện và thay đổi theo từng nghiệp vụ." />
    <AuditFilters applied={view.filters} onApply={apply} />
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      <p className="font-body-sm text-body-sm text-on-surface-variant">Chỉ đọc · giờ Việt Nam</p>
      <button type="button" className="nx-btn-secondary min-h-11" onClick={() => apply(view.filters)}>Làm mới nhật ký</button>
    </div>
    <QueryState pending={audit.isPending} error={audit.error} onRetry={() => void audit.refetch()} empty={!list.length}
      emptyText={view.page ? 'Đã đến cuối kết quả. Quay lại trang trước để xem bản ghi.' : 'Không tìm thấy bản ghi phù hợp.'}>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <AuditTimeline list={list} selected={selected} onPick={(id) => setPick(id === selected?.id ? '' : id)} />
        <aside className="hidden xl:block xl:col-span-5 min-w-0">
          {selected && <AuditChangePanel key={selected.id} entry={selected} />}
        </aside>
      </div>
    </QueryState>
    {(view.page > 0 || list.length === AUDIT_PAGE_SIZE) && <Pager label="Phân trang nhật ký" className="py-4" page={view.page} hasNext={list.length >= AUDIT_PAGE_SIZE} disabled={audit.isPending} onPage={turnPage} />}
  </>;
}
