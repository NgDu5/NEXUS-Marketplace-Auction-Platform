import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { token } from '../../../shared/api/session';
import { meQuery } from '../api';
import { workspaceOfRole } from '../workspaces';
import type { SessionState } from './useSession';

export function useSessionState(): SessionState {
  const client = useQueryClient();
  const [signed, setSigned] = useState(() => !!token());
  useEffect(() => { const auth = () => { client.clear(); setSigned(!!token()); };
    window.addEventListener('nexus-auth', auth); return () => window.removeEventListener('nexus-auth', auth); }, [client]);
  const meResult = useQuery(meQuery(signed));
  const me = meResult.isError ? undefined : meResult.data;
  return useMemo(() => ({ signed, me, pending: signed && meResult.isPending, error: meResult.error,
    can: (p: string) => me?.permissions.includes(p) ?? false,
    workspace: me ? workspaceOfRole(me.role) : null, sellerReady: me?.role === 'SELLER' && me.seller_approved === true,
  }), [signed, me, meResult.isPending, meResult.error]);
}
