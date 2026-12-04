import { createContext, useContext } from 'react';
import type { Profile } from '../types';
import type { Workspace } from '../workspaces';

export { WORKSPACE_LABEL, type Workspace } from '../workspaces';

export interface SessionState {
  signed: boolean; me?: Profile; pending: boolean; error: Error | null;
  can: (permission: string) => boolean; workspace: Workspace | null;
  sellerReady: boolean;
}

export const SessionContext = createContext<SessionState>({ signed: false, pending: false, error: null,
  can: () => false, workspace: null, sellerReady: false });
export const useSession = () => useContext(SessionContext);
