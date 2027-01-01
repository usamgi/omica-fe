import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { GroupPhoto, PhotoSticker } from './group-photo';
import { useVisiblePhotos } from './use-visible-photos';

const MINJI = { memberId: 'minji', name: 'minji', avatarUrl: 'minji.jpg' };
const ME = { memberId: 'me', name: 'me', avatarUrl: 'me.jpg' };

const sticker = (id: string, author: PhotoSticker['author']): PhotoSticker => ({
  id,
  emoji: '⭐',
  author,
  timeText: '방금',
  x: 0.5,
  y: 0.5,
  isMine: author === ME,
});

const photo = (id: string, authorId: string, extra: Partial<GroupPhoto> = {}): GroupPhoto => ({
  id,
  roomPhotoId: 1,
  authorId,
  authorName: authorId,
  authorAvatarUrl: `${id}.jpg`,
  timeText: '1시간 전',
  url: `${id}.jpg`,
  stickers: [],
  hiddenStickerCount: 0,
  commentCount: 0,
  isMine: false,
  isLocked: false,
  ...extra,
});

describe('useVisiblePhotos', () => {
  it('아무것도 하지 않으면 받은 사진 목록을 그대로 돌려준다', () => {
    const photos = [photo('a', 'minji')];
    const { result } = renderHook(() => useVisiblePhotos(photos));

    expect(result.current.visiblePhotos).toBe(photos);
  });

  it('내 사진을 지우면 목록에서 빠지고 남은 친구 사진이 모두 잠긴다', () => {
    const photos = [photo('me', 'me', { isMine: true }), photo('a', 'minji'), photo('b', 'doyun')];
    const { result } = renderHook(() => useVisiblePhotos(photos));

    act(() => result.current.deletePhoto('me'));

    expect(result.current.visiblePhotos.map(({ id, isLocked }) => [id, isLocked])).toEqual([
      ['a', true],
      ['b', true],
    ]);
  });

  it('차단하면 그 사람 사진이 빠지고, 남은 사진에서도 그 사람 이모티콘이 빠진다', () => {
    const photos = [
      photo('me', 'me', { isMine: true, stickers: [sticker('s1', MINJI), sticker('s2', ME)] }),
      photo('a', 'minji'),
    ];
    const { result } = renderHook(() => useVisiblePhotos(photos));

    act(() => result.current.blockAuthor('minji'));

    expect(result.current.visiblePhotos).toHaveLength(1);
    expect(result.current.visiblePhotos[0].stickers.map(({ id }) => id)).toEqual(['s2']);
    expect(result.current.visiblePhotos[0].isLocked).toBe(false);
  });

  it('남의 사진이 빠져도 내 사진이 남아 있으면 잠그지 않는다', () => {
    const photos = [photo('me', 'me', { isMine: true }), photo('a', 'minji'), photo('b', 'doyun')];
    const { result } = renderHook(() => useVisiblePhotos(photos));

    act(() => result.current.blockAuthor('minji'));

    expect(result.current.visiblePhotos.every(({ isLocked }) => !isLocked)).toBe(true);
  });
});
