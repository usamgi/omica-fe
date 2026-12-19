import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/api/api-fetch';

import { servMarkTodayMissionSeen } from './mission-services';
import { missionQueries } from './queries';
import { useMarkTodayMissionSeen } from './use-mark-today-mission-seen';

vi.mock('./mission-services', () => ({ servMarkTodayMissionSeen: vi.fn() }));

const { queryKey } = missionQueries.today();

function renderMarkSeen() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  queryClient.setQueryData(queryKey, {
    dailyMissionId: 15,
    word: '하늘',
    missionDate: '2026-12-20',
    seen: false,
  });
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  const { result } = renderHook(() => useMarkTodayMissionSeen(), { wrapper });

  return { result, seen: () => queryClient.getQueryData(queryKey)?.seen };
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('useMarkTodayMissionSeen', () => {
  it('봄 기록을 남기면 오늘 미션 캐시도 본 것으로 바꾼다', async () => {
    vi.mocked(servMarkTodayMissionSeen).mockResolvedValue(undefined);
    const { result, seen } = renderMarkSeen();

    await act(() => result.current.mutateAsync());

    expect(servMarkTodayMissionSeen).toHaveBeenCalledTimes(1);
    expect(seen()).toBe(true);
  });

  it('남기지 못하면 캐시는 안 본 채로 둔다', async () => {
    vi.mocked(servMarkTodayMissionSeen).mockRejectedValue(new ApiError(500, ''));
    const { result, seen } = renderMarkSeen();

    await act(async () => {
      await result.current.mutateAsync().catch(() => undefined);
    });

    expect(seen()).toBe(false);
  });
});
