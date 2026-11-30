import { useSyncExternalStore } from 'react';
import { useSession } from '../identity/hooks/useSession';

const PREFIX = 'nexus:recent-products:';
const CHANGED = 'nexus:recent-products-changed';
export const RECENT_LIMIT = 20;
const PRODUCT_ID = /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/i;

function rawHistory(scope: string | undefined): string {
  if (!scope) return '[]';
  try { return window.localStorage.getItem(PREFIX + scope) ?? '[]'; }
  catch { return '[]'; }
}

function parseHistory(value: string): string[] {
  try {
    const ids: unknown = JSON.parse(value);
    if (!Array.isArray(ids)) return [];
    return [...new Set(ids.filter((id): id is string => typeof id === 'string' && PRODUCT_ID.test(id)))].slice(0, RECENT_LIMIT);
  } catch { return []; }
}

export function readRecentProducts(scope: string): string[] {
  return parseHistory(rawHistory(scope));
}

function save(scope: string, ids: string[]) {
  try {
    if (ids.length) window.localStorage.setItem(PREFIX + scope, JSON.stringify(ids));
    else window.localStorage.removeItem(PREFIX + scope);
    window.dispatchEvent(new Event(CHANGED));
  } catch {
    // A browser may block local storage. Product browsing still works.
  }
}

export function rememberProduct(scope: string, id: string) {
  if (!PRODUCT_ID.test(id)) return;
  const ids = readRecentProducts(scope);
  if (ids[0] === id) return;
  save(scope, [id, ...ids.filter((item) => item !== id)].slice(0, RECENT_LIMIT));
}

export function clearRecentProducts(scope: string) {
  save(scope, []);
}

function subscribe(callback: () => void) {
  window.addEventListener(CHANGED, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(CHANGED, callback);
    window.removeEventListener('storage', callback);
  };
}

export function useRecentScope() {
  const { signed, pending, me } = useSession();
  if (pending) return undefined;
  return signed ? me?.id : 'guest';
}

export function useRecentProducts(scope: string | undefined) {
  const value = useSyncExternalStore(subscribe, () => rawHistory(scope), () => '[]');
  return parseHistory(value);
}
