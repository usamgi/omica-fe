import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/api/api-fetch';
import { servFetchRoomDetail } from '@/services/rooms/rooms-services';
import type { RoomDetailResponse } from '@/services/rooms/rooms-types';

import {
  servFetchPhotoComments,
  servFetchPhotoDetail,
  servFetchRoomPhotos,
} from './photo-services';
import type { RoomPhotoResponse } from './photo-types';
import { photoQueries } from './queries';
import { useRoomDayPhotos } from './use-room-day-photos';

vi.mock('./photo-services', () => ({
  servFetchRoomPhotos: vi.fn(),
  servFetchPhotoDetail: vi.fn(),
  servFetchPhotoComments: vi.fn(),
}));
vi.mock('@/services/rooms/rooms-services', () => ({ servFetchRoomDetail: vi.fn() }));

function photo(photoId: string, isOpen: boolean): RoomPhotoResponse {
  return {
    photoId,
    author: { memberId: 'm', nickname: '지우', profileImageUrl: null },
    caption: null,
    thumbnailUrl: 't.jpg',
    originalUrl: isOpen ? 'o.jpg' : null,
    isOpen,
    isMine: false,
    commentCount: 0,
    uploadedAt: '2026-12-12T11:00:00+09:00',
  };
}

function renderDay(
  photoId = 'a',
  queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } }),
) {
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
  const { result } = renderHook(() => useRoomDayPhotos('r-1', '2026-12-12', photoId), {
    wrapper,
  });

  return { result, queryClient };
}

const ROOM: RoomDetailResponse = {
  roomId: 'r-1',
  name: '대학 동기',
  myNickname: '유녕',
  emoji: '🐣',
  memberCount: 4,
  maxMembers: 10,
  isFavorite: false,
  joinedAt: '2026-12-01T00:00:00Z',
  createdAt: '2026-12-01T00:00:00Z',
};

afterEach(() => {
  vi.resetAllMocks();
});

describe('useRoomDayPhotos', () => {
  it('열린 사진만 이모티콘과 댓글, 이전 댓글 수를 읽어 사진 id마다 모은다', async () => {
    vi.mocked(servFetchRoomDetail).mockResolvedValue(ROOM);
    vi.mocked(servFetchRoomPhotos).mockResolvedValue({
      content: [photo('open', true), photo('locked', false)],
    });
    vi.mocked(servFetchPhotoDetail).mockResolvedValue({
      photoId: 'open',
      uploadedAt: '2026-11-26T03:00:00Z',
      isOpen: true,
      reactions: [],
    });
    vi.mocked(servFetchPhotoComments).mockResolvedValue({
      comments: [],
      previousCount: 7,
      hasPrevious: true,
    });

    const { result } = renderDay('open');

    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(result.current.data?.photos.map(({ photoId }) => photoId)).toEqual(['open', 'locked']);
    expect(Object.keys(result.current.data?.reactions ?? {})).toEqual(['open']);
    expect(result.current.data?.previousCommentCounts).toEqual({ open: 7 });
    expect(servFetchPhotoDetail).toHaveBeenCalledExactlyOnceWith('r-1', 'open', expect.anything());
    expect(servFetchPhotoComments).toHaveBeenCalledExactlyOnceWith(
      'r-1',
      'open',
      expect.anything(),
    );
  });

  it('하나라도 실패하면 그 에러를 돌려주고 읽는 중이 아니다', async () => {
    vi.mocked(servFetchRoomDetail).mockResolvedValue(ROOM);
    vi.mocked(servFetchRoomPhotos).mockRejectedValue(
      new ApiError(403, '', { code: 'NOT_ROOM_MEMBER' }),
    );

    const { result } = renderDay();

    await waitFor(() => expect(result.current.error).toBeInstanceOf(ApiError));
    expect(result.current.isPending).toBe(false);
    expect(result.current.data).toBeUndefined();
  });

  it('처음 읽을 때 사진 하나가 실패하면 다른 사진이 읽는 중이어도 빈 칸으로 그리지 않고 에러를 돌려준다', async () => {
    vi.mocked(servFetchRoomDetail).mockResolvedValue(ROOM);
    vi.mocked(servFetchRoomPhotos).mockResolvedValue({
      content: [photo('a', true), photo('b', true)],
    });
    vi.mocked(servFetchPhotoDetail).mockImplementation((_room, photoId) =>
      photoId === 'b'
        ? Promise.reject(new ApiError(404, '', { code: 'PHOTO_DELETED' }))
        : new Promise(() => {}),
    );
    vi.mocked(servFetchPhotoComments).mockResolvedValue({
      comments: [],
      previousCount: 0,
      hasPrevious: false,
    });

    const { result } = renderDay();

    await waitFor(() => expect(result.current.error).toBeInstanceOf(ApiError));
    expect(result.current.data).toBeUndefined();
    expect(result.current.isPending).toBe(false);
  });

  it('한 번 다 읽은 뒤에는 새 사진을 읽는 중이어도 보던 것을 계속 돌려준다', async () => {
    vi.mocked(servFetchRoomDetail).mockResolvedValue(ROOM);
    vi.mocked(servFetchRoomPhotos).mockResolvedValue({ content: [photo('a', true)] });
    vi.mocked(servFetchPhotoDetail).mockResolvedValue({
      photoId: 'a',
      uploadedAt: '2026-11-26T03:00:00Z',
      isOpen: true,
      reactions: [],
    });
    vi.mocked(servFetchPhotoComments).mockResolvedValue({
      comments: [],
      previousCount: 0,
      hasPrevious: false,
    });
    const { result, queryClient } = renderDay();
    await waitFor(() => expect(result.current.data).toBeDefined());

    vi.mocked(servFetchPhotoDetail).mockReturnValue(new Promise(() => {}));
    act(() => {
      queryClient.setQueryData(photoQueries.ofDay('r-1', '2026-12-12').queryKey, {
        content: [photo('new', true), photo('a', true)],
      });
    });

    await waitFor(() =>
      expect(result.current.data?.photos.map(({ photoId }) => photoId)).toEqual(['new', 'a']),
    );
    expect(result.current.isPending).toBe(false);
    expect(servFetchPhotoDetail).toHaveBeenCalledWith('r-1', 'new', expect.anything());
  });

  it('캐시의 목록에 처음 볼 사진이 없으면 에러 없이 다시 읽은 목록을 기다린다', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    queryClient.setQueryData(photoQueries.ofDay('r-1', '2026-12-12').queryKey, {
      content: [photo('a', false)],
    });
    vi.mocked(servFetchRoomDetail).mockResolvedValue(ROOM);
    vi.mocked(servFetchRoomPhotos).mockResolvedValue({
      content: [photo('new', true), photo('a', false)],
    });
    vi.mocked(servFetchPhotoDetail).mockResolvedValue({
      photoId: 'new',
      uploadedAt: '2026-11-26T03:00:00Z',
      isOpen: true,
      reactions: [],
    });
    vi.mocked(servFetchPhotoComments).mockResolvedValue({
      comments: [],
      previousCount: 0,
      hasPrevious: false,
    });

    const { result } = renderDay('new', queryClient);

    expect(result.current).toMatchObject({ data: undefined, isPending: true, error: null });
    await waitFor(() =>
      expect(result.current.data?.photos.map(({ photoId }) => photoId)).toEqual(['new', 'a']),
    );
    expect(result.current.data?.reactions).toEqual({ new: [] });
  });

  it('다시 읽어도 처음 볼 사진이 없으면 데이터와 에러 없이 읽기를 마친다', async () => {
    vi.mocked(servFetchRoomDetail).mockResolvedValue(ROOM);
    vi.mocked(servFetchRoomPhotos).mockResolvedValue({ content: [photo('a', false)] });

    const { result } = renderDay('gone');

    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(result.current).toMatchObject({ data: undefined, error: null });
  });
});
