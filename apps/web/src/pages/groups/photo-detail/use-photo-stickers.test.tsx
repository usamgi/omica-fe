import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  servCreateReaction,
  servDeleteReaction,
  servMoveReaction,
} from '@/services/photos/photo-services';
import type { PhotoDetailResponse, ReactionResponse } from '@/services/photos/photo-types';
import { photoQueries } from '@/services/photos/queries';
import { ApiError } from '@/shared/api/api-fetch';

import type { GroupPhoto, PhotoSticker, StickerAuthor } from './group-photo';
import { TAP_POINT } from './sticker-placement';
import { countMyStickers, usePhotoStickers } from './use-photo-stickers';

vi.mock('@/services/photos/photo-services', () => ({
  servCreateReaction: vi.fn(),
  servMoveReaction: vi.fn(),
  servDeleteReaction: vi.fn(),
}));

const ROOM_ID = 'room-1';
const ME: StickerAuthor = { memberId: 'me', name: '지우', avatarUrl: 'me.jpg' };
const MINJI: StickerAuthor = { memberId: 'minji', name: '민지', avatarUrl: 'minji.jpg' };

function makePhoto(stickers: PhotoSticker[]): GroupPhoto {
  return {
    id: 'doyun',
    roomPhotoId: 1,
    authorId: 'doyun',
    authorName: '도윤',
    authorAvatarUrl: '',
    timeText: '2시간 전',
    url: '',
    stickers,
    hiddenStickerCount: 0,
    commentCount: 0,
    isMine: false,
    isLocked: false,
  };
}

/** 서버에서 읽은 내 이모티콘. id는 서버 번호 그대로입니다. */
function mine(reactionId: number): PhotoSticker {
  return {
    id: String(reactionId),
    emoji: '🔥',
    x: 0.1,
    y: 0.1 * reactionId,
    isMine: true,
    author: ME,
    timeText: '1시간 전',
  };
}

function created(reactionId: number): ReactionResponse {
  return {
    reactionId,
    emoji: '😍',
    posX: 0.5,
    posY: 0.5,
    rotation: 0,
    member: { memberId: 'me', nickname: '지우', profileImageUrl: 'me.jpg' },
    createdAt: '2026-12-12T09:00:00Z',
    isMine: true,
  };
}

function renderStickers(
  stickers: PhotoSticker[],
  onSyncError = vi.fn(),
  queryClient = new QueryClient(),
) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(() => usePhotoStickers(ROOM_ID, [makePhoto(stickers)], ME, onSyncError), {
    wrapper,
  });
}

describe('usePhotoStickers', () => {
  beforeEach(() => {
    vi.mocked(servCreateReaction).mockReset().mockResolvedValue(created(99));
    vi.mocked(servMoveReaction).mockReset().mockResolvedValue(undefined);
    vi.mocked(servDeleteReaction).mockReset().mockResolvedValue(undefined);
  });

  it('탭으로 붙이면 사진 가운데(185, 240)에 내 이모티콘으로 붙고, 그 자리와 각도를 서버에 보낸다', async () => {
    const { result } = renderStickers([]);

    let outcome;
    act(() => {
      outcome = result.current.attach('doyun', '😍', TAP_POINT);
    });

    expect(outcome).toBe('attached');
    const [sticker] = result.current.photos[0].stickers;
    expect(sticker).toMatchObject({ emoji: '😍', isMine: true, author: ME, timeText: '방금' });
    expect(sticker.x).toBeCloseTo(185 / 370);
    expect(sticker.y).toBeCloseTo(240 / 493);
    expect(sticker.rotation).toEqual(expect.any(Number));
    expect(Math.abs(sticker.rotation ?? 0)).toBeLessThanOrEqual(10);
    expect(result.current.lastAttached).toEqual({
      photoId: 'doyun',
      stickerId: sticker.id,
      touch: undefined,
    });
    await waitFor(() =>
      expect(servCreateReaction).toHaveBeenCalledWith(ROOM_ID, 'doyun', {
        emoji: '😍',
        posX: sticker.x,
        posY: sticker.y,
        rotation: sticker.rotation,
      }),
    );
  });

  it('서버가 붙이기를 거절하면 붙인 이모티콘을 떼고 그 에러를 알린다', async () => {
    const error = new ApiError(400, '이모티콘은 5개까지 붙일 수 있어요');
    vi.mocked(servCreateReaction).mockRejectedValue(error);
    const onSyncError = vi.fn();
    const { result } = renderStickers([], onSyncError);

    act(() => {
      result.current.attach('doyun', '😍', TAP_POINT);
    });

    await waitFor(() => expect(onSyncError).toHaveBeenCalledWith(error));
    expect(result.current.photos[0].stickers).toEqual([]);
  });

  it('내 이모티콘이 5개인 사진에는 붙이지 않고 서버에도 보내지 않는다', () => {
    const { result } = renderStickers([1, 2, 3, 4, 5].map(mine));

    let outcome;
    act(() => {
      outcome = result.current.attach('doyun', '😍', TAP_POINT);
    });

    expect(outcome).toBe('full');
    expect(countMyStickers(result.current.photos[0].stickers)).toBe(5);
    expect(servCreateReaction).not.toHaveBeenCalled();
  });

  it('남이 붙인 이모티콘은 5개 한도에 세지 않는다', () => {
    const others = [1, 2, 3, 4, 5, 6].map((id) => ({ ...mine(id), isMine: false }));
    const { result } = renderStickers(others);

    let outcome;
    act(() => {
      outcome = result.current.attach('doyun', '😍', TAP_POINT);
    });

    expect(outcome).toBe('attached');
  });

  it('끌어다 놓은 자리가 차 있으면 비켜 붙고 손 뗀 자리에 터치 자국을 남긴다', () => {
    const atCenter: PhotoSticker = {
      id: '1',
      emoji: '⭐',
      x: 0.5,
      y: 0.5,
      isMine: false,
      author: MINJI,
      timeText: '방금',
    };
    const { result } = renderStickers([atCenter]);

    act(() => {
      result.current.attach('doyun', '😍', { x: 185, y: 246.5 }, { isDropped: true });
    });

    const added = result.current.photos[0].stickers[1];
    expect(added.y).toBeCloseTo((246.5 - 44) / 493);
    expect(result.current.lastAttached?.touch).toEqual({ x: 0.5, y: 0.5 });
  });

  it('탭으로 붙일 때는 비켜 붙어도 터치 자국이 없다', () => {
    const atTapPoint: PhotoSticker = {
      id: '1',
      emoji: '⭐',
      x: 185 / 370,
      y: 240 / 493,
      isMine: false,
      author: MINJI,
      timeText: '방금',
    };
    const { result } = renderStickers([atTapPoint]);

    act(() => {
      result.current.attach('doyun', '😍', TAP_POINT);
    });

    expect(result.current.photos[0].stickers).toHaveLength(2);
    expect(result.current.lastAttached?.touch).toBeUndefined();
  });

  it('다른 이모티콘 위로 옮기면 가장 가까운 빈 곳으로 비키고, 서버 번호로 그 자리를 보낸다', async () => {
    const { result } = renderStickers([mine(1), mine(3)]);

    act(() => {
      result.current.move('doyun', '3', { x: 37, y: 49.3 });
    });

    const [first, moved] = result.current.photos[0].stickers;
    expect(first).toMatchObject({ x: 0.1, y: 0.1 });
    const gap = Math.hypot((moved.x - first.x) * 370, (moved.y - first.y) * 493);
    expect(gap).toBeGreaterThanOrEqual(44);
    expect(gap).toBeLessThan(48);
    await waitFor(() =>
      expect(servMoveReaction).toHaveBeenCalledWith(ROOM_ID, 'doyun', 3, {
        posX: moved.x,
        posY: moved.y,
      }),
    );
  });

  it('조금만 옮기면 원래 자기 자리와는 겹쳐도 놓은 자리로 간다', () => {
    const { result } = renderStickers([mine(1)]);

    act(() => {
      result.current.move('doyun', '1', { x: 45, y: 55 });
    });

    const [moved] = result.current.photos[0].stickers;
    expect(moved.x).toBeCloseTo(45 / 370);
    expect(moved.y).toBeCloseTo(55 / 493);
  });

  it('사진에 빈 곳이 없으면 새로 붙이지도 옮기지도 않고 서버에도 보내지 않는다', () => {
    const everywhere = Array.from({ length: 10 * 14 }, (_, i) => ({
      ...mine(i + 2),
      x: ((i % 10) + 0.5) / 10,
      y: (Math.floor(i / 10) + 0.5) / 14,
      isMine: false,
    }));
    const { result } = renderStickers([mine(1), ...everywhere]);

    let outcome;
    act(() => {
      outcome = result.current.attach('doyun', '😍', TAP_POINT);
      result.current.move('doyun', '1', { x: 200, y: 200 });
    });

    expect(outcome).toBe('crowded');
    expect(result.current.photos[0].stickers).toHaveLength(141);
    expect(result.current.photos[0].stickers.find(({ id }) => id === '1')).toMatchObject({
      x: 0.1,
      y: 0.1,
    });
    expect(servCreateReaction).not.toHaveBeenCalled();
    expect(servMoveReaction).not.toHaveBeenCalled();
  });

  it('옮긴 자리를 서버가 거절하면 원래 자리로 돌아가고 에러를 알린다', async () => {
    const error = new ApiError(0, '', { code: 'NETWORK_ERROR' });
    vi.mocked(servMoveReaction).mockRejectedValue(error);
    const onSyncError = vi.fn();
    const { result } = renderStickers([mine(1)], onSyncError);

    act(() => {
      result.current.move('doyun', '1', { x: 300, y: 400 });
    });

    await waitFor(() => expect(onSyncError).toHaveBeenCalledWith(error));
    expect(result.current.photos[0].stickers[0]).toMatchObject({ x: 0.1, y: 0.1 });
  });

  it('한마디 칩 위에 끌어다 놓으면 칩 위로 비켜 붙고 손 뗀 자리에 터치 자국을 남긴다', () => {
    const caption = { left: 145, top: 429, right: 225, bottom: 477 };
    const { result } = renderStickers([]);

    act(() => {
      result.current.attach(
        'doyun',
        '😍',
        { x: 185, y: 453 },
        { isDropped: true, blocked: caption },
      );
    });

    const [added] = result.current.photos[0].stickers;
    expect(added.x).toBeCloseTo(185 / 370);
    expect(added.y).toBeCloseTo(412 / 493);
    expect(result.current.lastAttached?.touch).toEqual({ x: 185 / 370, y: 453 / 493 });
  });

  it('한마디 칩 위로 옮기면 칩 밖으로 밀어낸 자리로 간다', async () => {
    const caption = { left: 145, top: 429, right: 225, bottom: 477 };
    const { result } = renderStickers([mine(1)]);

    act(() => {
      result.current.move('doyun', '1', { x: 150, y: 460 }, caption);
    });

    const [moved] = result.current.photos[0].stickers;
    expect(moved.x).toBeCloseTo(128 / 370);
    expect(moved.y).toBeCloseTo(460 / 493);
    await waitFor(() =>
      expect(servMoveReaction).toHaveBeenCalledWith(ROOM_ID, 'doyun', 1, {
        posX: moved.x,
        posY: moved.y,
      }),
    );
  });

  it('사진 밖으로 옮기면 가장자리 20px 안쪽으로 당긴다', () => {
    const { result } = renderStickers([mine(1)]);

    act(() => {
      result.current.move('doyun', '1', { x: -50, y: 600 });
    });

    const [moved] = result.current.photos[0].stickers;
    expect(moved.x).toBeCloseTo(20 / 370);
    expect(moved.y).toBeCloseTo(473 / 493);
  });

  it('방금 붙인 이모티콘을 옮기면 붙이기가 끝나 받은 번호로 보낸다', async () => {
    let finishCreate: (reaction: ReactionResponse) => void = () => undefined;
    vi.mocked(servCreateReaction).mockReturnValue(
      new Promise((resolve) => {
        finishCreate = resolve;
      }),
    );
    const { result } = renderStickers([]);
    act(() => {
      result.current.attach('doyun', '😍', TAP_POINT);
    });
    const [sticker] = result.current.photos[0].stickers;

    act(() => {
      result.current.move('doyun', sticker.id, { x: 100, y: 100 });
    });
    expect(servMoveReaction).not.toHaveBeenCalled();

    await act(async () => finishCreate(created(42)));

    await waitFor(() =>
      expect(servMoveReaction).toHaveBeenCalledWith(ROOM_ID, 'doyun', 42, expect.any(Object)),
    );
  });

  it('지우면 그 이모티콘만 빠지고 서버에서도 떼며, 5개였으면 다시 붙일 수 있다', async () => {
    const { result } = renderStickers([1, 2, 3, 4, 5].map(mine));

    act(() => {
      result.current.remove('doyun', '3');
    });
    expect(result.current.photos[0].stickers.map(({ id }) => id)).toEqual(['1', '2', '4', '5']);
    await waitFor(() => expect(servDeleteReaction).toHaveBeenCalledWith(ROOM_ID, 'doyun', 3));

    let outcome;
    act(() => {
      outcome = result.current.attach('doyun', '😍', TAP_POINT);
    });
    expect(outcome).toBe('attached');
  });

  it('떼기를 서버가 거절하면 원래 자리에 다시 붙고 에러를 알린다', async () => {
    const error = new ApiError(500, '');
    vi.mocked(servDeleteReaction).mockRejectedValue(error);
    const onSyncError = vi.fn();
    const { result } = renderStickers([mine(1), mine(2), mine(3)], onSyncError);

    act(() => {
      result.current.remove('doyun', '2');
    });

    await waitFor(() => expect(onSyncError).toHaveBeenCalledWith(error));
    expect(result.current.photos[0].stickers.map(({ id }) => id)).toEqual(['1', '2', '3']);
  });

  describe('보는 동안 서버에서 다시 읽으면', () => {
    const friend = (reactionId: number): PhotoSticker => ({
      ...mine(reactionId),
      isMine: false,
      author: MINJI,
    });

    function renderServerPhoto(initial: GroupPhoto) {
      const queryClient = new QueryClient();
      const wrapper = ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      );
      return renderHook(
        ({ photo }: { photo: GroupPhoto }) => usePhotoStickers(ROOM_ID, [photo], ME, vi.fn()),
        { wrapper, initialProps: { photo: initial } },
      );
    }

    it('친구가 붙이고 옮기고 뗀 것을 따른다', () => {
      const { result, rerender } = renderServerPhoto(makePhoto([friend(1), friend(2)]));

      rerender({ photo: makePhoto([{ ...friend(2), x: 0.7 }, friend(3)]) });

      expect(result.current.photos[0].stickers).toMatchObject([{ id: '2', x: 0.7 }, { id: '3' }]);
    });

    it('내가 붙이는 중인 것과 뗀 것은 옛 목록이 와도 그대로 두고, 저장된 뒤에도 두 번 보이지 않는다', async () => {
      const { result, rerender } = renderServerPhoto(makePhoto([mine(1)]));
      act(() => {
        result.current.remove('doyun', '1');
        result.current.attach('doyun', '😍', TAP_POINT);
      });

      rerender({ photo: makePhoto([mine(1), friend(2)]) });
      expect(result.current.photos[0].stickers.map(({ emoji }) => emoji)).toEqual(['🔥', '😍']);
      expect(result.current.photos[0].stickers[0].id).toBe('2');

      await waitFor(() => expect(servCreateReaction).toHaveBeenCalled());
      rerender({ photo: makePhoto([friend(2), { ...mine(99), emoji: '😍' }]) });
      expect(result.current.photos[0].stickers.map(({ emoji }) => emoji)).toEqual(['🔥', '😍']);
    });

    it('잠긴 사진이 되면 서버가 준 수에 내 이모티콘을 더하지 않는다', () => {
      const { result, rerender } = renderServerPhoto(makePhoto([mine(1)]));

      rerender({ photo: { ...makePhoto([]), isLocked: true, hiddenStickerCount: 1 } });

      expect(result.current.photos[0]).toMatchObject({ stickers: [], hiddenStickerCount: 1 });
    });
  });

  describe('사진 상세 캐시', () => {
    const detailKey = photoQueries.detail(ROOM_ID, 'doyun').queryKey;

    /** 다시 들어올 때 읽는 사진 상세 캐시에 서버에서 읽은 이모티콘을 넣어 둡니다. */
    function cachedDetail(reactions: ReactionResponse[]) {
      const queryClient = new QueryClient();
      const detail: PhotoDetailResponse = {
        photoId: 'doyun',
        uploadedAt: '2026-12-12T08:00:00Z',
        isOpen: true,
        reactions,
      };
      queryClient.setQueryData(detailKey, detail);
      return queryClient;
    }

    it('붙이기가 저장되면 다시 들어와도 보이도록 캐시에 그 이모티콘을 넣는다', async () => {
      const queryClient = cachedDetail([]);
      const { result } = renderStickers([], vi.fn(), queryClient);

      act(() => {
        result.current.attach('doyun', '😍', TAP_POINT);
      });

      await waitFor(() =>
        expect(
          queryClient.getQueryData(detailKey)?.reactions.map(({ reactionId }) => reactionId),
        ).toEqual([99]),
      );
    });

    it('옮기기와 떼기가 저장되면 캐시의 이모티콘도 옮기고 뗀다', async () => {
      const queryClient = cachedDetail([
        { ...created(1), posX: 0.1, posY: 0.1 },
        { ...created(2), posX: 0.1, posY: 0.2 },
      ]);
      const { result } = renderStickers([mine(1), mine(2)], vi.fn(), queryClient);

      act(() => {
        result.current.move('doyun', '1', { x: 185, y: 246.5 });
      });
      await waitFor(() =>
        expect(queryClient.getQueryData(detailKey)?.reactions[0]).toMatchObject({
          posX: 0.5,
          posY: 0.5,
        }),
      );

      act(() => {
        result.current.remove('doyun', '2');
      });
      await waitFor(() =>
        expect(
          queryClient.getQueryData(detailKey)?.reactions.map(({ reactionId }) => reactionId),
        ).toEqual([1]),
      );
    });
  });
});
