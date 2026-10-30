import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { createRole, identityKeys } from '../api';
import { ErrorMessage } from '../../../shared/ui/Feedback';

export function CreateRoleForm() {
  const [error, setError] = useState<Error | null>(null);
  const client = useQueryClient();
  return <section className="rounded-xl bg-surface-container-low p-4"><h2 className="font-headline-sm text-headline-sm mb-3">Tạo vai trò mới</h2><form className="flex flex-col gap-3" onSubmit={async (e) => { e.preventDefault(); setError(null); const f = e.currentTarget; const b = Object.fromEntries(new FormData(f)) as Record<string, string>; try { await createRole({ code: b.code.toUpperCase(), name: b.name, description: b.description || null }); f.reset(); await client.invalidateQueries({ queryKey: identityKeys.roles }); } catch (err) { setError(err as Error); } }}>
    <label className="nx-label">Mã vai trò<input name="code" required pattern="[A-Za-z][A-Za-z0-9_]{1,49}" className="nx-input font-mono uppercase" placeholder="CUSTOM_SUPPORT" /></label><label className="nx-label">Tên hiển thị<input name="name" required className="nx-input" /></label><label className="nx-label">Mô tả<input name="description" className="nx-input" /></label><ErrorMessage error={error} /><button type="submit" className="nx-btn h-10">Tạo vai trò</button></form></section>;
}
