import { identityKeys, revokeSession } from '../api';
import type { SessionState } from '../types';
import type { AuthSession } from '../types';
import { time } from '../../../shared/lib/format';
import { ActionButton } from '../../../shared/ui/Actions';
import { Badge } from '../../../shared/ui/Badge';
import { QueryState } from '../../../shared/ui/Feedback';
import { Icon } from '../../../shared/ui/Icon';

export function SessionList({ list, liveCount, pending, error }: { list: readonly { r: AuthSession; state: SessionState }[]; liveCount: number; pending: boolean; error: Error | null }) {
  return (
      <section className="rounded-xl bg-surface-container-low p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3"><div><h2 className="font-headline-md text-headline-md">Phiên đang kích hoạt</h2><p className="font-body-sm text-body-sm text-on-surface-variant">{liveCount} phiên còn hiệu lực. Hết hạn sau 8 giờ hoặc 30 phút không hoạt động.</p></div></div>
        <QueryState pending={pending} error={error} empty={!list.length}>
          <ul className="flex flex-col gap-3">{list.map(({ r, state }) => <li key={r.id} className={`rounded-xl p-4 flex items-center gap-4 ${state === 'CURRENT' ? 'bg-surface-container ring-1 ring-tertiary/40' : 'bg-surface-container-lowest'}`} data-session-state={state}>
            <span className="w-11 h-11 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant"><Icon name={state === 'CURRENT' ? 'laptop_mac' : 'devices'} /></span>
            <div className="flex-1 min-w-0"><p className="font-label-lg text-label-lg text-on-surface flex items-center gap-2 flex-wrap">Phiên {r.id.slice(0, 8)} <Badge value={state} /></p><p className="font-body-sm text-body-sm text-on-surface-variant">Đăng nhập {time(r.issued_at)} · Hoạt động gần nhất {time(r.last_seen_at)}</p><p className="font-body-sm text-body-sm text-outline">Hết hạn tuyệt đối {time(r.expires_at)}{r.revoked_at ? ` · Thu hồi ${time(r.revoked_at)}` : ''}</p></div>
            {(state === 'ACTIVE') && <ActionButton refresh={[identityKeys.sessions]} className="nx-btn-secondary h-10 px-3" icon="close" confirm="Thu hồi phiên này?" work={() => revokeSession(r.id)}>Thu hồi phiên</ActionButton>}
          </li>)}</ul>
        </QueryState>
      </section>
  );
}
