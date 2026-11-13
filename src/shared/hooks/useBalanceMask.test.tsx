import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useBalanceMask } from './useBalanceMask';

const KEY = 'nexus.balance_hidden';

describe('useBalanceMask (hidden by default, like a banking app)', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('is hidden when nothing was saved, and a corrupted value stays hidden', () => {
    expect(renderHook(() => useBalanceMask()).result.current.hidden).toBe(true);
    localStorage.setItem(KEY, 'maybe');
    expect(renderHook(() => useBalanceMask()).result.current.hidden).toBe(true);
  });

  it('remembers the choice on this device and shares it between components', () => {
    const a = renderHook(() => useBalanceMask());
    const b = renderHook(() => useBalanceMask());
    act(() => a.result.current.toggle());
    expect(a.result.current.hidden).toBe(false);
    expect(b.result.current.hidden).toBe(false);
    expect(localStorage.getItem(KEY)).toBe('false');
    act(() => b.result.current.toggle());
    expect(a.result.current.hidden).toBe(true);
    expect(localStorage.getItem(KEY)).toBe('true');
  });
});
