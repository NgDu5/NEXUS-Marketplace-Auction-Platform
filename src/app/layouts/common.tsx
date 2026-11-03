import { useState } from 'react';
import { logout } from '../../features/identity/api';
import { saveToken } from '../../shared/api/session';
import { go } from '../../shared/lib/navigation';
import { Icon } from '../../shared/ui/Icon';

export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const [busy, setBusy] = useState(false);
  const out = async () => {
    setBusy(true);
    try { await logout(); } catch { /* session may already be revoked/expired: still clear the local token */ }
    saveToken(null); setBusy(false); go('');
  };
  return <button type="button" onClick={() => void out()} disabled={busy} className={compact ? 'w-11 h-11 inline-flex items-center justify-center rounded-full text-on-surface-variant hover:text-error hover:bg-surface-container transition-colors' : 'flex items-center gap-2 px-3 py-2 rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container-high font-label-md text-label-md w-full'} aria-label="Đăng xuất">
    <Icon name="logout" className="text-[20px]" />{!compact && 'Đăng xuất'}
  </button>;
}
