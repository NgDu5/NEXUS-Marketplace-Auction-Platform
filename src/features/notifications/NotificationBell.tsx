import { useQuery } from '@tanstack/react-query';
import { unreadCountQuery } from './api';
import { Icon } from '../../shared/ui/Icon';
import { Link } from '../../shared/ui/Link';

export function NotificationBell() {
  const q = useQuery(unreadCountQuery(true));
  const n = q.data?.unread ?? 0;
  return <Link to="notifications" ariaLabel={n ? `Thông báo, ${n} chưa đọc` : 'Thông báo'} className="relative p-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded transition-colors inline-flex">
    <Icon name="notifications" className="text-[22px]" />
    {n > 0 && <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-on-primary font-label-sm text-[11px] leading-[18px] text-center" data-testid="unread-count">{n > 99 ? '99+' : n}</span>}
  </Link>;
}
