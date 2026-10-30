import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSession } from '../hooks/useSession';
import { permissionsQuery, rolesQuery } from '../api';
import { RoleMatrix } from '../components/RoleMatrix';
import { RolesAside } from '../components/RolesAside';
import { QueryState } from '../../../shared/ui/Feedback';
import { OpsHeader, Stat } from '../../../shared/ui/OpsHeader';

export function AdminRolesPage() {
  const { can } = useSession();
  const roles = useQuery(rolesQuery());
  const perms = useQuery(permissionsQuery());
  const [selected, setSelected] = useState<string | null>(null);
  const role = (roles.data ?? []).find((r) => r.id === selected) ?? roles.data?.[0];
  return <>
    <OpsHeader title="Ma trận phân quyền & vai trò" stats={<><Stat label="Vai trò" value={roles.data?.length ?? 0} sub="Đang có" /><Stat label="Quyền" value={perms.data?.length ?? 0} sub="Danh mục" /><Stat label="Admin cuối" value={1} sub="Luôn được bảo vệ" tone="text-tertiary" /></>} />
    <QueryState pending={roles.isPending || perms.isPending} error={roles.error ?? perms.error}>
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <RolesAside roles={roles.data ?? []} role={role} onSelect={setSelected} canCreate={can('ROLE.CREATE')} />
        <section className="xl:col-span-8">{role && <RoleMatrix key={role.id} role={role} perms={perms.data ?? []} editable={can('ROLE.UPDATE')} />}</section>
      </div>
    </QueryState>
  </>;
}
