import type { Role } from '../types';
import { roleName } from '../permissionLabels';
import { CreateRoleForm } from './CreateRoleForm';
import { Icon } from '../../../shared/ui/Icon';

export function RolesAside({ roles, role, onSelect, canCreate }: { roles: readonly Role[]; role: Role | undefined; onSelect: (id: string) => void; canCreate: boolean }) {
  return (
        <aside className="xl:col-span-4 flex flex-col gap-4"><section className="rounded-xl bg-surface-container-low p-4"><h2 className="font-headline-sm text-headline-sm flex items-center gap-2 mb-3"><Icon name="badge" className="text-primary" />Danh sách vai trò</h2><ul className="flex flex-col gap-2">{roles.map((r) => <li key={r.id}><button type="button" onClick={() => onSelect(r.id)} aria-pressed={role === r} className={`w-full text-left rounded-lg p-3 ${role === r ? 'bg-surface-container-high ring-1 ring-primary/40' : 'bg-surface-container hover:bg-surface-container-high'}`}><p className="font-label-lg text-label-lg flex items-center justify-between">{roleName(r)}<span className="font-mono text-[11px] text-outline">{r.code}</span></p><p className="font-body-sm text-body-sm text-on-surface-variant">{r.permissions.length} quyền</p></button></li>)}</ul></section>
          {canCreate && <CreateRoleForm />}</aside>
  );
}
