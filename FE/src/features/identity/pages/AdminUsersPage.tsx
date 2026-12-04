import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../hooks/useSession';
import { auditQuery } from '../../operations/api';
import { rolesQuery, USERS_PAGE, usersQuery } from '../api';
import { UserAdminAside } from '../components/UserAdminAside';
import { UserFilters } from '../components/UserFilters';
import { UserRow } from '../components/UserRow';
import { filterUsers, recentAuditActivity, userCounts, type UserTab } from '../model';
import { Notice, QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader, Stat } from '../../../shared/ui/OpsHeader';
import { Pager } from '../../../shared/ui/Pager';

export function AdminUsersPage() {
  const { can, me } = useSession();
  const roles = useQuery(rolesQuery(can('ROLE.LIST')));
  const audit = useQuery(auditQuery({ enabled: can('AUDIT_LOG.VIEW') }));
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<UserTab>('all');
  const [page, setPage] = useState(0);
  const users = useQuery(usersQuery(q.trim(), tab === 'DISABLED' ? 'DISABLED' : '', tab === 'all' || tab === 'DISABLED' ? '' : tab, page));
  const [open, setOpen] = useState<string | null>(null);
  const assign = can('USER.ASSIGN_ROLE');
  const everyone = users.data ?? [];
  const counts = userCounts(everyone);
  const list = filterUsers(everyone, q, tab);
  const recent = recentAuditActivity(audit.data ?? []);
  return <>
    <OpsHeader cols={4} title="Quản trị người dùng & vai trò" stats={<><Stat label="Tài khoản" value={everyone.length} sub="Trong trang này" /><Stat label="Người bán" value={counts.SELLER} sub="Vai trò Người bán" tone="text-secondary" /><Stat label="Bị khóa" value={counts.DISABLED} sub="Phiên đã thu hồi" tone="text-error" /><Stat label="Vai trò" value={roles.data?.length ?? 0} sub="Mỗi tài khoản một vai trò" /></>} />
    {!assign && <Notice tone="info" className="mb-4">Bạn có thể xem và tìm tài khoản. Quản trị viên có quyền đổi vai trò.</Notice>}
    <UserFilters q={q} setQ={(v) => { setQ(v); setPage(0); }} tab={tab} setTab={(t) => { setTab(t); setPage(0); }} counts={counts} />
    <QueryState pending={users.isPending} error={users.error} empty={!list.length}>
      <div className="rounded-xl bg-surface-container-low">
        <table className="nx-table w-full max-xl:block" role="table" aria-label="Danh sách tài khoản">
          <thead className="max-xl:sr-only" role="rowgroup"><tr role="row"><th scope="col">Tài khoản</th><th scope="col">Vai trò</th><th scope="col">Trạng thái</th><th scope="col" className="text-right">Thao tác</th></tr></thead>
          <tbody className="max-xl:block max-xl:divide-y max-xl:divide-outline-variant" role="rowgroup">
            {list.map((u) => <UserRow key={u.id} u={u} roles={roles.data ?? []} assign={assign} self={me?.id === u.id}
              open={open === u.id} onToggle={() => setOpen(open === u.id ? null : u.id)} />)}
          </tbody>
        </table>
      </div>
      <p className="mt-3 font-label-sm text-label-sm text-on-surface-variant">{list.length} tài khoản trên trang {page + 1}</p>
      <Pager className="mt-3" page={page} hasNext={everyone.length >= USERS_PAGE} onPage={setPage} />
    </QueryState>
    <UserAdminAside
      canAudit={can('AUDIT_LOG.VIEW')}
      recent={recent}
      loading={audit.isLoading}
      error={audit.error}
      onRetry={() => void audit.refetch()}
    />
  </>;
}
