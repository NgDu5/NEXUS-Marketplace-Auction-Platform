import { useQuery } from '@tanstack/react-query';
import { currentSessionId } from '../../../shared/api/session';
import { sessionsQuery } from '../api';
import { AccountHeader } from '../components/AccountHeader';
import { PortalNav } from '../components/PortalNav';
import { ChangePasswordForm } from './PasswordPages';
import { SessionList } from '../components/SessionList';
import { sessionState } from '../model';

export function SecurityPage() {
  const sessions = useQuery(sessionsQuery());
  const current = currentSessionId();
  const list = (sessions.data ?? []).map((r) => ({ r, state: sessionState(r, current) }));
  const live = list.filter((x) => x.state === 'ACTIVE' || x.state === 'CURRENT');
  return <>
    <AccountHeader crumb="Phiên đăng nhập & bảo mật" title="Phiên đăng nhập & bảo mật" />
    <PortalNav current="security" />
    <div className="flex flex-col gap-6">
      <ChangePasswordForm />
      <SessionList list={list} liveCount={live.length} pending={sessions.isPending} error={sessions.error} />
    </div>
  </>;
}
