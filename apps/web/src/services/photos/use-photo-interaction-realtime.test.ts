import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { connectHomeStream } from '@/services/home/home-stream';

import { servFetchRoomPhotos } from './photo-services';
import type { RoomPhotoResponse } from './photo-types';
import { photoQueries } from './queries';
import { usePhotoInteractionRealtime } from './use-photo-interaction-realtime';

vi.mock('@/services/home/home-stream', () => ({ connectHomeStream: vi.fn() }));
vi.mock('./photo-services', () => ({ servFetchRoomPhotos: vi.fn() }));

const DAY_KEY = photoQueries.ofDay('r-1', '2026-12-12').queryKey;

function photo(photoId: string, overrides: Partial<RoomPhotoResponse> = {}): RoomPhotoResponse {
  return {
    photoId,
    roomPhotoId: 1,
    author: { memberId: 'm', nickname: '지우', profileImageUrl: null },
    caption: null,
    thumbnailUrl: 'old.jpg',
    originalUrl: null,
    isOpen: false,
    isMine: false,
    reactionCount: 0,
    commentCount: 0,
    uploadedAt: '2026-12-12T11:00:00+09:00',
    ...overrides,
  };
}

function renderRealtime(isLocked: boolean) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(DAY_KEY, { content: [photo('p1'), photo('p2')] });
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  renderHook(() => usePhotoInteractionRealtime('r-1', '2026-12-12', isLocked), { wrapper });
  const stream = vi.mocked(connectHomeStream).mock.calls[0][0];

  return { queryClient, invalidate, stream };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(connectHomeStream).mockReturnValue(new Promise(() => {}));
});

afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe('usePhotoInteractionRealtime', () => {
  it('열린 날은 이모티콘이 바뀐 그 사진만 다시 읽고, 다른 그룹과 답글 신호에는 읽지 않는다', () => {
    const { invalidate, stream } = renderRealtime(false);

    act(() => {
      stream.onPhotoInteraction({ roomId: 'r-2', photoId: 'p1', kind: 'REACTION' });
      stream.onPhotoInteraction({ roomId: 'r-1', photoId: 'p1', kind: 'REPLY' });
    });
    expect(invalidate).not.toHaveBeenCalled();

    act(() => stream.onPhotoInteraction({ roomId: 'r-1', photoId: 'p1', kind: 'REACTION' }));
    expect(invalidate).toHaveBeenCalledExactlyOnceWith({
      queryKey: photoQueries.detail('r-1', 'p1').queryKey,
    });
    expect(servFetchRoomPhotos).not.toHaveBeenCalled();
  });

  it('잠긴 날은 수만 옮겨, 보던 사진의 순서와 주소를 바꾸지 않고 목록은 다시 읽을 것으로 남긴다', async () => {
    vi.mocked(servFetchRoomPhotos).mockResolvedValue({
      content: [
        photo('new'),
        photo('p1', { thumbnailUrl: 'new.jpg', reactionCount: 6, commentCount: 4 }),
        photo('p2'),
      ],
    });
    const { queryClient, stream } = renderRealtime(true);

    await act(async () =>
      stream.onPhotoInteraction({ roomId: 'r-1', photoId: 'p1', kind: 'REPLY' }),
    );

    expect(queryClient.getQueryData(DAY_KEY)?.content).toEqual([
      photo('p1', { reactionCount: 6, commentCount: 4 }),
      photo('p2'),
    ]);
    expect(queryClient.getQueryState(DAY_KEY)?.isInvalidated).toBe(true);
  });

  it('잠긴 날에 보고 있지 않은 날의 사진 신호가 오면 읽지 않는다', () => {
    const { stream } = renderRealtime(true);

    act(() => stream.onPhotoInteraction({ roomId: 'r-1', photoId: 'other', kind: 'REACTION' }));

    expect(servFetchRoomPhotos).not.toHaveBeenCalled();
  });

  it('신호가 이어서 오면 늦게 끝난 앞의 결과로 되돌리지 않는다', async () => {
    const finish: ((count: number) => void)[] = [];
    vi.mocked(servFetchRoomPhotos).mockImplementation(
      () =>
        new Promise((resolve) => {
          finish.push((reactionCount) => resolve({ content: [photo('p1', { reactionCount })] }));
        }),
    );
    const { queryClient, stream } = renderRealtime(true);
    const signal = { roomId: 'r-1', photoId: 'p1', kind: 'REACTION' } as const;
    act(() => {
      stream.onPhotoInteraction(signal);
      stream.onPhotoInteraction(signal);
    });

    await act(async () => finish[1](2));
    await act(async () => finish[0](1));

    expect(queryClient.getQueryData(DAY_KEY)?.content[0].reactionCount).toBe(2);
  });

  it('끊긴 동안 60초마다, 다시 연결되면 한 번 그룹의 이모티콘을 다시 읽는다', async () => {
    const { invalidate, stream } = renderRealtime(false);

    act(() => stream.onOpenChange(true));
    expect(invalidate).not.toHaveBeenCalled();

    act(() => stream.onOpenChange(false));
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    act(() => stream.onOpenChange(true));

    expect(invalidate.mock.calls).toEqual([
      [{ queryKey: ['photos', 'detail', 'r-1'] }],
      [{ queryKey: ['photos', 'detail', 'r-1'] }],
    ]);
  });
});
