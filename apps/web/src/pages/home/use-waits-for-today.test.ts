import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useWaitsForToday } from './use-waits-for-today';

/** 한국 시간 2026-12-16 00:06 */
const JUST_AFTER_MIDNIGHT = Date.parse('2026-12-15T15:06:00Z');

function deferred() {
  let resolve: () => void = () => undefined;
  const promise = new Promise<void>((done) => {
    resolve = done;
  });

  return { promise, resolve };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('useWaitsForToday', () => {
  it('캐시 보드가 오늘 것이면 기다리지 않고 다시 받지도 않는다', () => {
    vi.useFakeTimers({ now: JUST_AFTER_MIDNIGHT });
    const refetch = vi.fn(() => Promise.resolve());

    const { result } = renderHook(() => useWaitsForToday('2026-12-16', refetch));

    expect(result.current).toBe(false);
    expect(refetch).not.toHaveBeenCalled();
  });

  it('캐시 보드가 어제 것이면 다시 받는 동안 기다리고, 오늘 보드가 오면 푼다', () => {
    vi.useFakeTimers({ now: JUST_AFTER_MIDNIGHT });
    const fetching = deferred();
    const refetch = vi.fn(() => fetching.promise);

    const { result, rerender } = renderHook(({ date }) => useWaitsForToday(date, refetch), {
      initialProps: { date: '2026-12-15' },
    });

    expect(result.current).toBe(true);
    expect(refetch).toHaveBeenCalledTimes(1);

    rerender({ date: '2026-12-16' });
    expect(result.current).toBe(false);
  });

  it('다시 받아도 어제 보드면(시계 차이) 받기가 끝난 뒤 기다림을 푼다', async () => {
    vi.useFakeTimers({ now: JUST_AFTER_MIDNIGHT });
    const fetching = deferred();
    const refetch = vi.fn(() => fetching.promise);

    const { result } = renderHook(() => useWaitsForToday('2026-12-15', refetch));
    expect(result.current).toBe(true);

    await act(async () => {
      fetching.resolve();
      await fetching.promise;
    });

    expect(result.current).toBe(false);
  });

  it('가짜 보드처럼 날짜가 없으면 기다리지 않는다', () => {
    const refetch = vi.fn(() => Promise.resolve());

    const { result } = renderHook(() => useWaitsForToday(undefined, refetch));

    expect(result.current).toBe(false);
  });
});
