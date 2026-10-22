import { createContext, useContext } from 'react';
import type { Profile } from '../types';

export interface IdentitySession {
  profile: Profile | null; pending: boolean; error: string;
  refresh: () => Promise<void>; login: (email: string, password: string) => Promise<void>; logout: () => Promise<void>;
}
export const SessionContext = createContext<IdentitySession | null>(null);

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error('Missing identity session provider');
  return session;
}
