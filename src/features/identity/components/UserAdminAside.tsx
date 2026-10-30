import type { AuditEntry } from '../../operations/types';
import { time } from '../../../shared/lib/format';
import { actionLabels } from '../../../shared/lib/labels';
import { Icon } from '../../../shared/ui/Icon';
import { Link } from '../../../shared/ui/Link';

export function UserAdminAside({ canAudit, recent }: { canAudit: boolean; recent: readonly AuditEntry[] }) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mt-6">
      <section className="rounded-xl bg-surface-container-low p-5 flex flex-col gap-3" aria-label="Nhật ký kiểm toán gần đây"><div className="flex items-center justify-between gap-2"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2"><Icon name="history" className="text-primary" />Nhật ký tài khoản & vai trò gần đây</h2>{canAudit && <Link to="admin/audit" className="font-label-md text-label-md text-primary hover:underline">Xem toàn bộ nhật ký</Link>}</div>
        {!canAudit ? <p className="font-body-sm text-body-sm text-on-surface-variant">Cần quyền AUDIT_LOG.VIEW để xem.</p> : recent.length ? <ul className="flex flex-col gap-2">{recent.map((a) => <li key={a.id} className="rounded-lg bg-surface-container p-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-body-sm text-body-sm"><span className="font-mono text-[12px] text-outline">{time(a.occurred_at)}</span><span className="text-on-surface">{actionLabels[a.action] ?? a.action}</span><span className="text-on-surface-variant break-words min-w-0">{a.details}</span></li>)}</ul> : <p className="font-body-sm text-body-sm text-on-surface-variant">Chưa có sự kiện gán vai trò/khóa tài khoản.</p>}</section>
    </div>
  );
}
