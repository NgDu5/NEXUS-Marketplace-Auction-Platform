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
    saveToken(null);
    setBusy(false);
    go('');
  };
  return (
    <button
      type="button"
      onClick={() => void out()}
      disabled={busy}
      title={compact ? 'Đăng xuất' : undefined}
      className={
        compact
          ? 'mx-auto flex h-[42px] w-[42px] items-center justify-center rounded-xl border border-[#D4B483]/20 bg-white/[0.03] text-white/70 transition-colors hover:border-red-400/45 hover:bg-red-500/12 hover:text-red-300'
          : 'flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 font-label-md text-label-md text-white/75 transition-colors hover:border-red-400/25 hover:bg-red-500/10 hover:text-red-300'
      }
      aria-label="Đăng xuất"
    >
      <Icon name="logout" className="shrink-0 text-[20px]" />
      {!compact && <span className="whitespace-nowrap">Đăng xuất</span>}
    </button>
  );
}
