import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { liveAware, liveConnected, resetLiveForTests, subscribeLive } from './live';

class FakeSocket {
  static instances: FakeSocket[] = [];
  static OPEN = 1;
  readyState = 0;
  sent: string[] = [];
  onopen: (() => void) | null = null;
  onmessage: ((e: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public url: string) { FakeSocket.instances.push(this); }
  send(data: string) { this.sent.push(data); }
  close() { this.readyState = 3; this.onclose?.(); }
  open() { this.readyState = 1; this.onopen?.(); }
  push(message: unknown) { this.onmessage?.({ data: JSON.stringify(message) }); }
}

describe('live channel', () => {
  beforeEach(() => { FakeSocket.instances = []; vi.stubGlobal('WebSocket', FakeSocket); vi.useFakeTimers(); });
  afterEach(() => { resetLiveForTests(); vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('opens one socket, subscribes, and calls back only for the topic that changed', () => {
    const lot = vi.fn(), list = vi.fn();
    subscribeLive('auction:1', lot);
    subscribeLive('auctions', list);
    expect(FakeSocket.instances).toHaveLength(1);
    const ws = FakeSocket.instances[0];
    expect(ws.url).toMatch(/^wss?:\/\/.+\/ws\/live$/);
    expect(liveConnected()).toBe(false);
    ws.open();
    expect(liveConnected()).toBe(true);
    expect(JSON.parse(ws.sent[0])).toEqual({ op: 'subscribe', topics: ['auction:1', 'auctions'] });
    lot.mockClear(); list.mockClear();                       // the read-again after a connect is not under test here
    ws.push({ type: 'changed', topic: 'auction:1' });
    expect(lot).toHaveBeenCalledTimes(1);
    expect(list).not.toHaveBeenCalled();
    ws.push({ type: 'pong' });
    expect(lot).toHaveBeenCalledTimes(1);
  });

  it('is slow to poll while the channel is up and quick while it is down', () => {
    const interval = liveAware(30000, 4000);
    expect(interval()).toBe(4000);
    subscribeLive('auctions', () => {});
    FakeSocket.instances[0].open();
    expect(interval()).toBe(30000);
    FakeSocket.instances[0].close();
    expect(interval()).toBe(4000);
  });

  it('reconnects with a back-off and reads again once the channel is back', () => {
    const cb = vi.fn();
    subscribeLive('auctions', cb);
    FakeSocket.instances[0].open();
    cb.mockClear();
    FakeSocket.instances[0].close();
    expect(FakeSocket.instances).toHaveLength(1);
    vi.advanceTimersByTime(1100);
    expect(FakeSocket.instances).toHaveLength(2);
    FakeSocket.instances[1].open();
    expect(cb).toHaveBeenCalledTimes(1);
    expect(JSON.parse(FakeSocket.instances[1].sent[0])).toEqual({ op: 'subscribe', topics: ['auctions'] });
  });

  it('unsubscribes a topic nobody listens to and closes the socket a little after the last listener left', () => {
    const stop = subscribeLive('auction:9', () => {});
    const ws = FakeSocket.instances[0];
    ws.open();
    stop();
    expect(ws.sent.some((s) => JSON.parse(s).op === 'unsubscribe')).toBe(true);
    expect(ws.readyState).toBe(1);
    vi.advanceTimersByTime(5100);
    expect(ws.readyState).toBe(3);
  });
});
