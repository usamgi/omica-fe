import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { HomeBoardResponse } from '@/services/home/home-types';
import { missionQueries } from '@/services/missions/queries';
import { DAY_MS, MINUTE_MS } from '@/shared/lib/date';

import { useMidnightRefresh } from './use-midnight-refresh';

const fetchBoard = vi.hoisted(() => vi.fn<() => Promise<HomeBoardResponse>>());

vi.mock('@/services/home/queries', () => ({
  homeQueries: { board: () => ({ queryKey: ['home', 'board'], queryFn: fetchBoard }) },
}));

/** 한국 시간 2026-12-15 23:59:00 */
const ONE_MINUTE_BEFORE_MIDNIGHT = Date.parse('2026-12-15T14:59:00Z');

function boardOf(missionDate: string): HomeBoardResponse {
  return { missionDate, word: '나무', friendCount: 0, myPhoto: null, friendPhotos: [] };
}

function renderMidnightRefresh() {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  const { unmount } = renderHook(() => useMidnightRefresh(), { wrapper });

  return { invalidate, unmount };
}

afterEach(() => {
  vi.useRealTimers();
  fetchBoard.mockReset();
});

describe('useMidnightRefresh', () => {
  it('자정 전에는 읽지 않고, 자정이 되면 바로 홈 보드와 오늘 미션을 다시 읽는다', async () => {
    vi.useFakeTimers({ now: ONE_MINUTE_BEFORE_MIDNIGHT });
    fetchBoard.mockResolvedValue(boardOf('2026-12-16'));
    const { invalidate } = renderMidnightRefresh();

    await vi.advanceTimersByTimeAsync(MINUTE_MS - 1);
    expect(fetchBoard).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(fetchBoard).toHaveBeenCalledTimes(1);
    expect(invalidate).toHaveBeenCalledWith({ queryKey: missionQueries.today().queryKey });
  });

  it('받은 보드가 아직 어제면 1초 뒤에 다시 받고, 오늘 보드가 오면 멈춘다', async () => {
    vi.useFakeTimers({ now: ONE_MINUTE_BEFORE_MIDNIGHT });
    fetchBoard
      .mockResolvedValueOnce(boardOf('2026-12-15'))
      .mockResolvedValue(boardOf('2026-12-16'));
    renderMidnightRefresh();

    await vi.advanceTimersByTimeAsync(MINUTE_MS);
    expect(fetchBoard).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1_000);
    expect(fetchBoard).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetchBoard).toHaveBeenCalledTimes(2);
  });

  it('계속 어제 보드가 오면 다섯 번까지만 다시 받는다', async () => {
    vi.useFakeTimers({ now: ONE_MINUTE_BEFORE_MIDNIGHT });
    fetchBoard.mockResolvedValue(boardOf('2026-12-15'));
    renderMidnightRefresh();

    await vi.advanceTimersByTimeAsync(MINUTE_MS + 10_000);

    expect(fetchBoard).toHaveBeenCalledTimes(6);
  });

  it('다음 날 자정에도 다시 읽는다', async () => {
    vi.useFakeTimers({ now: ONE_MINUTE_BEFORE_MIDNIGHT });
    fetchBoard
      .mockResolvedValueOnce(boardOf('2026-12-16'))
      .mockResolvedValue(boardOf('2026-12-17'));
    renderMidnightRefresh();

    await vi.advanceTimersByTimeAsync(MINUTE_MS);
    await vi.advanceTimersByTimeAsync(DAY_MS);

    expect(fetchBoard).toHaveBeenCalledTimes(2);
  });

  it('화면을 떠나면 자정이 지나도 다시 읽지 않는다', async () => {
    vi.useFakeTimers({ now: ONE_MINUTE_BEFORE_MIDNIGHT });
    const { unmount } = renderMidnightRefresh();

    unmount();
    await vi.advanceTimersByTimeAsync(MINUTE_MS);

    expect(fetchBoard).not.toHaveBeenCalled();
  });
});
