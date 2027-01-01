import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servFetchHomeBoard } from './home-services';
import { connectHomeStream } from './home-stream';
import type { FriendPhotoResponse, HomeBoardResponse } from './home-types';
import { homeQueries } from './queries';
import { useHomeBoard } from './use-home-board';
import { useHomeRealtime } from './use-home-realtime';

vi.mock('./home-services', () => ({ servFetchHomeBoard: vi.fn() }));
vi.mock('./home-stream', () => ({ connectHomeStream: vi.fn() }));

const BOARD_KEY = homeQueries.board().queryKey;

function friend(photoId: string, memberId: string, uploadedAt: string): FriendPhotoResponse {
  return {
    photoId,
    memberId,
    roomId: 'r-1',
    authorName: `${memberId} 이름`,
    thumbnailUrl: `https://img.test/${photoId}.jpg`,
    isOpen: true,
    uploadedAt,
    previews: [],
  };
}

function board(friendPhotos: FriendPhotoResponse[]): HomeBoardResponse {
  return {
    missionDate: '2026-12-11',
    word: '컵',
    friendCount: friendPhotos.length,
    myPhoto: null,
    friendPhotos,
  };
}

interface StreamCallbacks {
  onNewPhoto: () => void;
  onPhotoRemoved: () => void;
  onPhotoInteraction: () => void;
  onOpenChange: (isOpen: boolean) => void;
  signal: AbortSignal;
}

function renderRealtime(initial: HomeBoardResponse) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(BOARD_KEY, initial);
  const onArrival = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  const { unmount } = renderHook(() => useHomeRealtime(onArrival), { wrapper });
  const stream = vi.mocked(connectHomeStream).mock.calls[0][0] as StreamCallbacks;

  return { queryClient, onArrival, stream, unmount };
}

const OLD = friend('old', 'a', '2026-12-11T08:00:00+09:00');

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(connectHomeStream).mockReturnValue(new Promise(() => {}));
});

afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe('useHomeRealtime', () => {
  it('새 사진 신호가 오면 마지막 사진 뒤의 사진을 받아 보드 앞에 넣고 알린다', async () => {
    vi.mocked(servFetchHomeBoard).mockResolvedValue(
      board([friend('new', 'b', '2026-12-11T09:00:00+09:00')]),
    );
    const { queryClient, onArrival, stream } = renderRealtime(board([OLD]));

    await act(async () => stream.onNewPhoto());

    expect(servFetchHomeBoard).toHaveBeenCalledWith(expect.any(AbortSignal), OLD.uploadedAt);
    const cached = queryClient.getQueryData(BOARD_KEY);
    expect(cached?.friendPhotos.map(({ photoId }) => photoId)).toEqual(['new', 'old']);
    expect(onArrival).toHaveBeenCalledExactlyOnceWith('b 이름');
  });

  it('새 사진이 없으면 알리지 않는다', async () => {
    vi.mocked(servFetchHomeBoard).mockResolvedValue(board([]));
    const { onArrival, stream } = renderRealtime(board([OLD]));

    await act(async () => stream.onNewPhoto());

    expect(onArrival).not.toHaveBeenCalled();
  });

  it('받는 중에 신호가 여러 번 와도 끝난 뒤 한 번만 더 받는다', async () => {
    let finishFirst: (value: HomeBoardResponse) => void = () => {};
    vi.mocked(servFetchHomeBoard)
      .mockReturnValueOnce(new Promise((resolve) => (finishFirst = resolve)))
      .mockResolvedValue(board([]));
    const { stream } = renderRealtime(board([OLD]));

    await act(async () => {
      stream.onNewPhoto();
      stream.onNewPhoto();
      stream.onNewPhoto();
      finishFirst(board([]));
    });

    expect(servFetchHomeBoard).toHaveBeenCalledTimes(2);
  });

  it('친구 사진이 하나도 없으면 보드 전체를 받아 넣고, 첫 사진도 알린다', async () => {
    vi.mocked(servFetchHomeBoard).mockResolvedValue(
      board([friend('first', 'b', '2026-12-11T09:00:00+09:00')]),
    );
    const { queryClient, onArrival, stream } = renderRealtime(board([]));

    await act(async () => stream.onNewPhoto());

    expect(servFetchHomeBoard).toHaveBeenCalledWith(expect.any(AbortSignal));
    expect(queryClient.getQueryData(BOARD_KEY)?.friendPhotos).toHaveLength(1);
    expect(onArrival).toHaveBeenCalledExactlyOnceWith('b 이름');
  });

  it('전체 다시 읽기가 진행 중이면 끝난 뒤 그 결과 위에 새 사진을 합친다', async () => {
    const LATER = friend('later', 'c', '2026-12-11T08:30:00+09:00');
    let finishRefetch: (value: HomeBoardResponse) => void = () => {};
    vi.mocked(servFetchHomeBoard).mockResolvedValue(
      board([friend('new', 'b', '2026-12-11T09:00:00+09:00')]),
    );
    const { queryClient, stream } = renderRealtime(board([OLD]));
    void queryClient.fetchQuery({
      queryKey: BOARD_KEY,
      queryFn: () => new Promise<HomeBoardResponse>((resolve) => (finishRefetch = resolve)),
    });

    await act(async () => stream.onNewPhoto());
    expect(servFetchHomeBoard).not.toHaveBeenCalled();

    await act(async () => finishRefetch(board([LATER, OLD])));

    expect(servFetchHomeBoard).toHaveBeenCalledWith(expect.any(AbortSignal), LATER.uploadedAt);
    const cached = queryClient.getQueryData(BOARD_KEY);
    expect(cached?.friendPhotos.map(({ photoId }) => photoId)).toEqual(['new', 'later', 'old']);
  });

  it('친구가 사진을 지우면 보드 전체를 다시 읽는다', async () => {
    const { queryClient, stream } = renderRealtime(board([OLD]));
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    await act(async () => stream.onPhotoRemoved());

    expect(invalidate).toHaveBeenCalledWith({ queryKey: BOARD_KEY });
    expect(servFetchHomeBoard).not.toHaveBeenCalled();
  });

  it('연결이 끊긴 동안만 60초마다 새 사진을 확인하고, 다시 열리면 멈춘다', async () => {
    vi.mocked(servFetchHomeBoard).mockResolvedValue(board([]));
    const { stream } = renderRealtime(board([OLD]));

    act(() => stream.onOpenChange(false));
    act(() => stream.onOpenChange(false));
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(servFetchHomeBoard).toHaveBeenCalledTimes(1);

    act(() => stream.onOpenChange(true));
    await act(() => vi.advanceTimersByTimeAsync(120_000));
    expect(servFetchHomeBoard).toHaveBeenCalledTimes(1);
  });

  it('처음 열릴 때와 끊겼다 다시 열릴 때마다 보드 전체를 다시 읽는다', () => {
    const { queryClient, stream } = renderRealtime(board([OLD]));
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');

    act(() => stream.onOpenChange(true));
    expect(invalidate).toHaveBeenCalledExactlyOnceWith({ queryKey: BOARD_KEY });

    act(() => stream.onOpenChange(false));
    act(() => stream.onOpenChange(true));
    expect(invalidate).toHaveBeenCalledTimes(2);
  });

  it('받다가 실패해도 알리지 않고 다음 신호에 다시 받는다', async () => {
    vi.mocked(servFetchHomeBoard)
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValue(board([friend('new', 'b', '2026-12-11T09:00:00+09:00')]));
    const { onArrival, stream } = renderRealtime(board([OLD]));

    await act(async () => stream.onNewPhoto());
    expect(onArrival).not.toHaveBeenCalled();

    await act(async () => stream.onNewPhoto());
    expect(onArrival).toHaveBeenCalledOnce();
  });

  it('홈을 떠나면 연결을 끊고 확인도 멈춘다', async () => {
    const { stream, unmount } = renderRealtime(board([OLD]));
    act(() => stream.onOpenChange(false));

    unmount();
    await vi.advanceTimersByTimeAsync(120_000);

    expect(stream.signal.aborted).toBe(true);
    expect(servFetchHomeBoard).not.toHaveBeenCalled();
  });

  it('화면이 안 보이면 연결을 닫고, 다시 보이면 새로 연다', () => {
    let visibility: DocumentVisibilityState = 'visible';
    const spy = vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
    const { stream } = renderRealtime(board([OLD]));

    visibility = 'hidden';
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect(stream.signal.aborted).toBe(true);

    visibility = 'visible';
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect(connectHomeStream).toHaveBeenCalledTimes(2);

    spy.mockRestore();
  });
});

describe('실시간으로 받지 못한 친구 사진을 다시 맞출 때', () => {
  const NEW = friend('new', 'b', '2026-12-11T09:00:00+09:00');
  const selectPhotoIds = (response: HomeBoardResponse) =>
    response.friendPhotos.map(({ photoId }) => photoId);

  function enterHome(queryClient: QueryClient) {
    const onArrival = vi.fn();
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client: queryClient }, children);
    const { result, unmount } = renderHook(
      () => {
        useHomeRealtime(onArrival);
        return useHomeBoard(selectPhotoIds).data;
      },
      { wrapper },
    );
    const stream = vi.mocked(connectHomeStream).mock.lastCall?.[0] as StreamCallbacks;

    return { result, unmount, stream, onArrival };
  }

  const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

  it.each([
    { change: '올린 사진이 보인다', after: [NEW, OLD], expected: ['new', 'old'] },
    { change: '지운 사진이 빠진다', after: [], expected: [] },
  ])('30초 안에 홈으로 돌아와도 그사이 친구가 $change', async ({ after, expected }) => {
    const queryClient = new QueryClient();
    vi.mocked(servFetchHomeBoard).mockResolvedValue(board([OLD]));
    const first = enterHome(queryClient);
    await wait(0);
    act(() => first.stream.onOpenChange(true));
    await wait(5_000);
    first.unmount();

    vi.mocked(servFetchHomeBoard).mockResolvedValue(board(after));
    await wait(10_000);
    const second = enterHome(queryClient);
    act(() => second.stream.onOpenChange(true));
    await wait(0);

    expect(second.result.current).toEqual(expected);
    expect(second.onArrival).not.toHaveBeenCalled();
  });

  it('첫 연결이 늦게 열리면 그사이 친구가 올린 사진이 보인다', async () => {
    vi.mocked(servFetchHomeBoard).mockResolvedValue(board([OLD]));
    const { result, stream } = enterHome(new QueryClient());
    await wait(0);
    act(() => stream.onOpenChange(false));

    vi.mocked(servFetchHomeBoard).mockResolvedValue(board([NEW, OLD]));
    await wait(6_000);
    act(() => stream.onOpenChange(true));
    await wait(0);

    expect(result.current).toEqual(['new', 'old']);
  });

  it('연결이 열린 채 새 사진 받기에 실패하면 다음 신호를 기다리지 않고 보드에 보인다', async () => {
    vi.mocked(servFetchHomeBoard).mockResolvedValue(board([OLD]));
    const { result, stream, onArrival } = enterHome(new QueryClient());
    await wait(0);
    act(() => stream.onOpenChange(true));
    await wait(0);

    vi.mocked(servFetchHomeBoard)
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValue(board([NEW, OLD]));
    act(() => stream.onNewPhoto());
    await wait(0);

    expect(result.current).toEqual(['new', 'old']);
    expect(onArrival).not.toHaveBeenCalled();
  });

  it('보드를 한 번도 못 받았으면 60초 확인이 실패해도 실패 상태를 그대로 둔다', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    vi.mocked(servFetchHomeBoard).mockRejectedValue(new Error('network'));
    const { stream } = enterHome(queryClient);
    await wait(0);
    act(() => stream.onOpenChange(false));

    vi.mocked(servFetchHomeBoard)
      .mockRejectedValueOnce(new Error('network'))
      .mockReturnValue(new Promise(() => {}));
    await wait(60_000);

    expect(servFetchHomeBoard).toHaveBeenCalledTimes(2);
    expect(queryClient.getQueryState(BOARD_KEY)?.status).toBe('error');
  });

  it('새 사진을 받는 중에 홈을 떠나면 보드를 쓰는 다른 화면에서 다시 읽지 않는다', async () => {
    const queryClient = new QueryClient();
    vi.mocked(servFetchHomeBoard).mockResolvedValue(board([OLD]));
    const { stream, unmount } = enterHome(queryClient);
    await wait(0);
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client: queryClient }, children);
    renderHook(() => useHomeBoard(selectPhotoIds), { wrapper });

    vi.mocked(servFetchHomeBoard).mockImplementationOnce(
      (signal) =>
        new Promise((_, reject) => {
          signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    act(() => stream.onNewPhoto());
    await wait(0);
    unmount();
    await wait(0);

    expect(servFetchHomeBoard).toHaveBeenCalledTimes(2);
  });
});
