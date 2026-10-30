import { Icon } from '../../../shared/ui/Icon';

export type ActorFilter = 'ALL' | 'USER' | 'SYSTEM';
export type RangeFilter = 'ALL' | '1h' | '24h';

export function AuditFilters({ q, setQ, actor, setActor, range, onRange, active }: {
  q: string; setQ: (q: string) => void; actor: ActorFilter; setActor: (a: ActorFilter) => void; range: RangeFilter; onRange: (r: RangeFilter) => void; active: string[];
}) {
  const clear = () => { setQ(''); setActor('ALL'); onRange('ALL'); };
  return (
    <section className="rounded-xl bg-surface-container-low p-4 mb-4 flex flex-col gap-3" aria-label="Bộ lọc nhật ký">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <label className="relative md:col-span-5"><span className="sr-only">Lọc</span><Icon name="filter_alt" className="absolute left-3 top-1/2 -translate-y-1/2 text-outline" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Lọc theo hành động hoặc mô tả…" className="nx-input pl-10 h-11" /></label>
        <label className="md:col-span-3 nx-label"><span className="sr-only">Khoảng thời gian</span><select value={range} onChange={(e) => onRange(e.target.value as RangeFilter)} className="nx-input h-11"><option value="ALL">Khoảng thời gian: tất cả</option><option value="1h">1 giờ gần nhất</option><option value="24h">24 giờ gần nhất</option></select></label>
        <label className="md:col-span-3 nx-label"><span className="sr-only">Tác nhân</span><select value={actor} onChange={(e) => setActor(e.target.value as typeof actor)} className="nx-input h-11"><option value="ALL">Tác nhân: tất cả</option><option value="USER">Người dùng</option><option value="SYSTEM">Hệ thống / Worker</option></select></label>
        <button type="button" className="nx-btn-secondary h-11 md:col-span-1" onClick={clear} disabled={!active.length}>Xóa</button>
      </div>
      <div className="flex flex-wrap items-center gap-2 font-label-sm text-label-sm"><span className="text-outline uppercase">Đang áp bộ lọc</span>{active.length ? active.map((x) => <span key={x} className="nx-chip bg-surface-container-highest text-on-surface-variant">{x}</span>) : <span className="text-on-surface-variant">Không có</span>}<span className="ml-auto text-on-surface-variant flex items-center gap-1"><Icon name="lock" className="text-[14px]" />Support không xem được nhật ký thô; chỉ Admin (AUDIT_LOG.VIEW). Lọc theo tài nguyên: </span></div>
    </section>
  );
}
