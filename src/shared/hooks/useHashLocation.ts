import { useSyncExternalStore } from 'react';

const subscribe = (change: () => void) => { window.addEventListener('hashchange', change); return () => window.removeEventListener('hashchange', change); };
const snapshot = () => window.location.hash;

/** The hash route as `#/path/to/page?key=value`: `path` has no leading `#/` and no query. */
export function parseHash(hash: string) {
  return { path: hash.replace(/^#\/?/, '').split('?')[0], params: new URLSearchParams(hash.split('?')[1] ?? '') };
}

export function useHashLocation() {
  return parseHash(useSyncExternalStore(subscribe, snapshot));
}
