import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { INBOX_PAGE, inboxQuery, markAllRead, markRead, notificationKeys, targetOf } from './api';
import { AccountHeader } from '../identity/components/AccountHeader';
import { PortalNav } from '../identity/components/PortalNav';
import { time } from '../../shared/lib/format';
import { go } from '../../shared/lib/navigation';
import { useAction } from '../../shared/hooks/useAction';
import { ActionButton } from '../../shared/ui/Actions';
import { ErrorMessage, QueryState } from '../../shared/ui/Feedback';

export function NotificationsPage() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [page, setPage] = useState(0);
  const q = useQuery(inboxQuery(unreadOnly, page));
  const open = useAction([notificationKeys.all]);
  const rows = q.data ?? [];
  return <>
    <AccountHeader crumb="Thông báo" title="Hộp thông báo" lead="Thông báo trong ứng dụng về đơn hàng, đấu giá, khiếu nại và hồ sơ của bạn." />
    <PortalNav current="notifications" />
    <div className="flex flex-wrap items-center gap-3 mb-4">
      <label className="flex items-center gap-2 font-body-sm text-body-sm"><input type="checkbox" checked={unreadOnly} onChange={(e) => { setUnreadOnly(e.target.checked); setPage(0); }} />Chỉ chưa đọc</label>
      <ActionButton className="nx-btn-secondary" refresh={[notificationKeys.all]} work={markAllRead} successText={null}>Đánh dấu đã đọc tất cả</ActionButton>
    </div>
    <ErrorMessage error={open.error} />
    <QueryState pending={q.isPending} error={q.error} empty={!rows.length} emptyText="Chưa có thông báo.">
      <ul className="flex flex-col gap-2" data-testid="inbox">{rows.map((n) => { const to = targetOf(n); return <li key={n.id} className={`rounded-xl p-4 flex flex-col gap-1 ${n.read_at ? 'bg-surface-container-low' : 'bg-primary/10 ring-1 ring-primary/30'}`} data-unread={n.read_at ? 'false' : 'true'}>
        <div className="flex flex-wrap items-center gap-2"><strong className="font-label-lg text-label-lg">{n.title}</strong>{!n.read_at && <span className="nx-chip bg-primary/15 text-primary">Mới</span>}<span className="font-label-sm text-label-sm text-outline ml-auto">{time(n.created_at)}</span></div>
        <p className="font-body-sm text-body-sm text-on-surface-variant whitespace-pre-line">{n.body}</p>
        <div className="flex gap-2 pt-1">
          {to && <button type="button" className="nx-btn-ghost" onClick={() => open.mutate(async () => { if (!n.read_at) await markRead(n.id); go(to); })}>Xem chi tiết</button>}
          {!n.read_at && <button type="button" className="nx-btn-ghost" onClick={() => open.mutate(() => markRead(n.id))}>Đánh dấu đã đọc</button>}
        </div>
      </li>; })}</ul>
      <div className="flex justify-between mt-4"><button type="button" className="nx-btn-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Trang trước</button><button type="button" className="nx-btn-secondary" disabled={rows.length < INBOX_PAGE} onClick={() => setPage(page + 1)}>Trang sau</button></div>
    </QueryState>
  </>;
}
