import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { connectHomeStream } from '@/services/home/home-stream';

import { roomsQueries } from './queries';
import { useRoomRealtime } from './use-room-realtime';

vi.mock('@/services/home/home-stream', () => ({ connectHomeStream: vi.fn() }));

interface StreamCallbacks {
  onNewPhoto: (roomId: string | null) => void;
  onPhotoRemoved: (roomId: string | null) => void;
  onOpenChange: (isOpen: boolean) => void;
  signal: AbortSignal;
}

function renderRealtime(roomId?: string) {
  const queryClient = new QueryClient();
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  const { unmount } = renderHook(() => useRoomRealtime(roomId), { wrapper });
  const stream = vi.mocked(connectHomeStream).mock.calls[0][0] as StreamCallbacks;

  return { invalidate, stream, unmount };
}

/** 다시 읽은 쿼리 키 */
function invalidatedKeys(invalidate: ReturnType<typeof renderRealtime>['invalidate']) {
  return invalidate.mock.calls.map(([filters]) => filters?.queryKey);
}

const ROOM_KEYS = [
  roomsQueries.missions('r-1').queryKey,
  roomsQueries.members('r-1').queryKey,
  ['photos', 'day', 'r-1'],
];

beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(connectHomeStream).mockReturnValue(new Promise(() => {}));
});

afterEach(() => {
  vi.useRealTimers();
  vi.resetAllMocks();
});

describe('useRoomRealtime', () => {
  it('그룹 리스트는 어느 그룹에 사진이 올라오거나 지워져도 내 그룹 목록을 다시 읽는다', () => {
    const { invalidate, stream } = renderRealtime();

    act(() => stream.onNewPhoto('r-1'));
    act(() => stream.onPhotoRemoved('r-2'));

    expect(invalidatedKeys(invalidate)).toEqual([
      roomsQueries.list().queryKey,
      roomsQueries.list().queryKey,
    ]);
  });

  it('그룹 상세는 보고 있는 그룹에 사진이 올라오거나 지워지면 날짜 탭, 멤버, 사진을 다시 읽는다', () => {
    const { invalidate, stream } = renderRealtime('r-1');

    act(() => stream.onNewPhoto('r-1'));
    expect(invalidatedKeys(invalidate)).toEqual(ROOM_KEYS);

    invalidate.mockClear();
    act(() => stream.onPhotoRemoved('r-1'));
    expect(invalidatedKeys(invalidate)).toEqual(ROOM_KEYS);
  });

  it('그룹 상세는 다른 그룹의 신호를 무시하고, 그룹을 모르는 신호면 다시 읽는다', () => {
    const { invalidate, stream } = renderRealtime('r-1');

    act(() => stream.onNewPhoto('r-2'));
    act(() => stream.onPhotoRemoved('r-2'));
    expect(invalidate).not.toHaveBeenCalled();

    act(() => stream.onNewPhoto(null));
    expect(invalidatedKeys(invalidate)).toEqual(ROOM_KEYS);
  });

  it('끊긴 동안 60초마다 다시 읽고, 다시 연결되면 한 번 더 읽은 뒤 확인을 멈춘다', async () => {
    const { invalidate, stream } = renderRealtime();

    act(() => stream.onOpenChange(true));
    act(() => stream.onOpenChange(false));
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    expect(invalidate).toHaveBeenCalledTimes(1);

    act(() => stream.onOpenChange(true));
    expect(invalidate).toHaveBeenCalledTimes(2);

    await act(() => vi.advanceTimersByTimeAsync(120_000));
    expect(invalidate).toHaveBeenCalledTimes(2);
  });

  it('화면을 떠나면 연결을 끊는다', () => {
    const { stream, unmount } = renderRealtime('r-1');

    unmount();

    expect(stream.signal.aborted).toBe(true);
  });
});
