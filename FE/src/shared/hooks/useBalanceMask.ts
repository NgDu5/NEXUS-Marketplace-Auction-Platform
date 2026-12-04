import { useSyncExternalStore } from 'react';

const KEY = 'nexus.balance_hidden';
const listeners = new Set<() => void>();

/** Money is hidden by default, like a banking app. The choice is remembered on this device and shared by every balance on screen. */
function read(): boolean {
  try { const v = window.localStorage.getItem(KEY); return v !== 'false' && v !== '0'; } catch { return true; }
}

function write(hidden: boolean) {
  try { window.localStorage.setItem(KEY, String(hidden)); } catch { /* private mode: the choice lasts until reload */ }
  memory = hidden;
  listeners.forEach((l) => l());
}

let memory: boolean | null = null;
const snapshot = () => (memory ?? read());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function useBalanceMask() {
  const hidden = useSyncExternalStore(subscribe, snapshot, () => true);
  return { hidden, toggle: () => write(!hidden) };
}

export const MASK = '••••••';
