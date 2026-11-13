import { useEffect } from 'react';
import { useQueryClient, type QueryKey } from '@tanstack/react-query';

/**
 * The live channel: the server tells the browser "this changed, read it again" over one WebSocket, so pages do not have to ask every second.
 * It is only a hint (no data). When the channel is down the pages fall back to a slow poll (see {@link liveAware}), and after every (re)connect they read again once.
 */
type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();
let socket: WebSocket | null = null;
let connected = false;
let attempt = 0;
let retryTimer: ReturnType<typeof setTimeout> | undefined;
let pingTimer: ReturnType<typeof setInterval> | undefined;
let idleTimer: ReturnType<typeof setTimeout> | undefined;

export const liveConnected = () => connected;

/** A refetch interval that is slow while the live channel is up and quick while it is not (React Query evaluates it on every tick). */
export const liveAware = (whenLive: number, whenDown: number) => () => (connected ? whenLive : whenDown);

const url = () => `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/live`;

function send(payload: unknown) { if (socket && socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(payload)); }

function fire(topic: string) { listeners.get(topic)?.forEach((l) => { try { l(); } catch { /* one broken listener must not stop the others */ } }); }

function open() {
  if (socket || typeof WebSocket === 'undefined') return;
  let ws: WebSocket;
  try { ws = new WebSocket(url()); } catch { schedule(); return; }
  socket = ws;
  ws.onopen = () => {
    connected = true; attempt = 0;
    send({ op: 'subscribe', topics: [...listeners.keys()] });
    pingTimer = setInterval(() => send({ op: 'ping' }), 25000);
    listeners.forEach((set) => set.forEach((l) => { try { l(); } catch { /* ignore */ } })); // anything missed while the channel was down
  };
  ws.onmessage = (e) => {
    try { const m = JSON.parse(String(e.data)) as { type?: string; topic?: string }; if (m.type === 'changed' && m.topic) fire(m.topic); } catch { /* not for us */ }
  };
  ws.onclose = () => { connected = false; socket = null; if (pingTimer) clearInterval(pingTimer); schedule(); };
  ws.onerror = () => { try { ws.close(); } catch { /* already closed */ } };
}

function schedule() {
  if (retryTimer || listeners.size === 0) return;
  const wait = Math.min(15000, 1000 * 2 ** attempt++);
  retryTimer = setTimeout(() => { retryTimer = undefined; if (listeners.size > 0) open(); }, wait);
}

/** Calls back whenever the topic changes. Returns the function that stops listening; the socket closes a few seconds after the last listener left. */
export function subscribeLive(topic: string, listener: Listener): () => void {
  if (idleTimer) { clearTimeout(idleTimer); idleTimer = undefined; }
  const set = listeners.get(topic) ?? new Set<Listener>();
  const isNew = set.size === 0;
  set.add(listener); listeners.set(topic, set);
  if (!socket) open(); else if (isNew) send({ op: 'subscribe', topics: [topic] });
  return () => {
    const s = listeners.get(topic);
    if (!s) return;
    s.delete(listener);
    if (s.size === 0) { listeners.delete(topic); send({ op: 'unsubscribe', topics: [topic] }); }
    if (listeners.size === 0) idleTimer = setTimeout(() => { if (listeners.size === 0 && socket) { const closing = socket; socket = null; connected = false; if (pingTimer) clearInterval(pingTimer); closing.close(); } }, 5000);
  };
}

/** Re-reads the given queries whenever one of the topics changes. */
export function useLiveInvalidate(topics: readonly string[], keys: readonly QueryKey[]) {
  const client = useQueryClient();
  const joined = topics.join('|'), serialized = JSON.stringify(keys);
  useEffect(() => {
    const refresh = () => { for (const queryKey of keys) void client.invalidateQueries({ queryKey }); };
    const stops = topics.map((t) => subscribeLive(t, refresh));
    return () => stops.forEach((stop) => stop());
    // topics and keys are compared by value
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, joined, serialized]);
}

/** For tests: forget every listener and close the socket. */
export function resetLiveForTests() {
  listeners.clear(); if (socket) { try { socket.close(); } catch { /* ignore */ } }
  socket = null; connected = false; attempt = 0;
  if (retryTimer) clearTimeout(retryTimer); retryTimer = undefined;
  if (pingTimer) clearInterval(pingTimer); if (idleTimer) clearTimeout(idleTimer); idleTimer = undefined;
}
