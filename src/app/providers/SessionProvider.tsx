import type { ReactNode } from 'react';
import { SessionContext } from '../../features/identity/hooks/useSession';
import { useSessionState } from '../../features/identity/hooks/useSessionState';

export function SessionProvider({ children }: { children: ReactNode }) {
  return <SessionContext.Provider value={useSessionState()}>{children}</SessionContext.Provider>;
}
