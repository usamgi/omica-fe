import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/api/api-fetch';

import { servSharePhoto } from './photo-services';
import { useSharePhoto } from './use-share-photo';

vi.mock('./photo-services', () => ({ servSharePhoto: vi.fn() }));

const input = { photoId: 'p-1', roomIds: ['room-2'] };

function renderShare() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  const { result } = renderHook(() => useSharePhoto(), { wrapper });

  return {
    share: () => act(() => result.current.mutateAsync(input).catch(() => {})),
    invalidatedKeys: () =>
      invalidate.mock.calls.map(([filters]) => String(filters?.queryKey)).sort(),
  };
}

afterEach(() => {
  vi.resetAllMocks();
});

describe('useSharePhoto', () => {
  it('고른 그룹에 올리고 홈과 그룹과 그룹 사진을 다시 읽는다', async () => {
    vi.mocked(servSharePhoto).mockResolvedValue();
    const { share, invalidatedKeys } = renderShare();

    await share();

    expect(servSharePhoto).toHaveBeenCalledWith('p-1', ['room-2']);
    expect(invalidatedKeys()).toEqual(['home', 'photos', 'rooms']);
  });

  it('자정이 지나 실패하면 오늘 미션도 다시 읽는다', async () => {
    vi.mocked(servSharePhoto).mockRejectedValue(
      new ApiError(400, '', { code: 'MISSION_NOT_TODAY' }),
    );
    const { share, invalidatedKeys } = renderShare();

    await share();

    expect(invalidatedKeys()).toEqual(['home', 'missions', 'rooms']);
  });

  it('다른 이유로 실패하면 홈과 그룹만 다시 읽는다', async () => {
    vi.mocked(servSharePhoto).mockRejectedValue(new ApiError(403, '', { code: 'NOT_ROOM_MEMBER' }));
    const { share, invalidatedKeys } = renderShare();

    await share();

    expect(invalidatedKeys()).toEqual(['home', 'rooms']);
  });
});
