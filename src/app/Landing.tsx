import { useEffect } from 'react';
import { useSession } from '../features/identity/hooks/useSession';
import { homeFor } from '../features/identity/workspaces';

export function Landing() {
  const { me } = useSession();
  useEffect(() => { if (me) window.location.replace('#/' + (me.role === 'BUYER' ? '' : homeFor(me.role, me.seller_approved))); }, [me]);
  return <p role="status" className="text-on-surface-variant">Đang mở không gian làm việc…</p>;
}
