import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { GroupPhoto, PhotoSticker } from './group-photo';
import { TAP_POINT } from './sticker-placement';
import { countMyStickers, usePhotoStickers } from './use-photo-stickers';

function makePhoto(stickers: PhotoSticker[]): GroupPhoto {
  return {
    id: 'doyun',
    authorName: '도윤',
    authorAvatarUrl: '',
    timeText: '2시간 전',
    url: '',
    stickers,
    commentCount: 0,
    isMine: false,
    isLocked: false,
  };
}

function mine(id: string): PhotoSticker {
  return { id, emoji: '🔥', x: 0.1, y: 0.1 * Number(id.slice(1)), isMine: true };
}

describe('usePhotoStickers', () => {
  it('탭으로 붙이면 사진 가운데(185, 240)에 내 이모티콘으로 붙는다', () => {
    const { result } = renderHook(() => usePhotoStickers([makePhoto([])]));

    let outcome;
    act(() => {
      outcome = result.current.attach('doyun', '😍', TAP_POINT);
    });

    expect(outcome).toBe('attached');
    const [sticker] = result.current.photos[0].stickers;
    expect(sticker).toMatchObject({ emoji: '😍', isMine: true });
    expect(sticker.x).toBeCloseTo(185 / 370);
    expect(sticker.y).toBeCloseTo(240 / 493);
    expect(Math.abs(sticker.rotation ?? 0)).toBeLessThanOrEqual(10);
    expect(result.current.lastAttached).toEqual({
      photoId: 'doyun',
      stickerId: sticker.id,
      touch: undefined,
    });
  });

  it('내 이모티콘이 5개인 사진에는 붙이지 않는다', () => {
    const full = ['m1', 'm2', 'm3', 'm4', 'm5'].map(mine);
    const { result } = renderHook(() => usePhotoStickers([makePhoto(full)]));

    let outcome;
    act(() => {
      outcome = result.current.attach('doyun', '😍', TAP_POINT);
    });

    expect(outcome).toBe('full');
    expect(countMyStickers(result.current.photos[0].stickers)).toBe(5);
  });

  it('남이 붙인 이모티콘은 5개 한도에 세지 않는다', () => {
    const others = Array.from({ length: 6 }, (_, i) => ({ ...mine(`m${i + 1}`), isMine: false }));
    const { result } = renderHook(() => usePhotoStickers([makePhoto(others)]));

    let outcome;
    act(() => {
      outcome = result.current.attach('doyun', '😍', TAP_POINT);
    });

    expect(outcome).toBe('attached');
  });

  it('끌어다 놓은 자리가 차 있으면 비켜 붙고 손 뗀 자리에 터치 자국을 남긴다', () => {
    const atCenter: PhotoSticker = { id: 'o1', emoji: '⭐', x: 0.5, y: 0.5, isMine: false };
    const { result } = renderHook(() => usePhotoStickers([makePhoto([atCenter])]));

    act(() => {
      result.current.attach('doyun', '😍', { x: 185, y: 246.5 }, { isDropped: true });
    });

    const added = result.current.photos[0].stickers[1];
    expect(added.y).toBeCloseTo((246.5 - 26) / 493);
    expect(result.current.lastAttached?.touch).toEqual({ x: 0.5, y: 0.5 });
  });

  it('탭으로 붙일 때는 비켜 붙어도 터치 자국이 없다', () => {
    const atTapPoint: PhotoSticker = {
      id: 'o1',
      emoji: '⭐',
      x: 185 / 370,
      y: 240 / 493,
      isMine: false,
    };
    const { result } = renderHook(() => usePhotoStickers([makePhoto([atTapPoint])]));

    act(() => {
      result.current.attach('doyun', '😍', TAP_POINT);
    });

    expect(result.current.photos[0].stickers).toHaveLength(2);
    expect(result.current.lastAttached?.touch).toBeUndefined();
  });
});
