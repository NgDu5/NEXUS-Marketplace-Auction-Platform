import type { ReactNode } from 'react';
import { SessionContext, useSessionController } from '../../features/identity';

/** Puts the signed-in session (see useSessionController) in context for every screen. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const session = useSessionController();
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}
