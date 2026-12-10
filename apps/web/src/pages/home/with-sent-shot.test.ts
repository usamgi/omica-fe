import { describe, expect, it } from 'vitest';

import type { HomeBoard } from './home-types';
import { withSentShot } from './with-sent-shot';

const BOARD: HomeBoard = {
  myPhoto: null,
  friendPhotos: [
    { id: 'a', authorName: '유진', photoUrl: 'a.jpg', isOpen: false },
    { id: 'b', authorName: '지수', photoUrl: 'b.jpg', isOpen: true },
  ],
  friendCount: 2,
};

describe('withSentShot', () => {
  it('보낸 사진을 내 칸에 넣는다', () => {
    expect(withSentShot(BOARD, 'blob:sent', false).myPhoto).toMatchObject({
      photoUrl: 'blob:sent',
      isOpen: true,
    });
  });

  it('열지 않으면 친구 사진의 열림 상태를 그대로 둔다', () => {
    const { friendPhotos } = withSentShot(BOARD, 'blob:sent', false);

    expect(friendPhotos.map(({ isOpen }) => isOpen)).toEqual([false, true]);
  });

  it('열면 친구 사진을 모두 연다', () => {
    const { friendPhotos } = withSentShot(BOARD, 'blob:sent', true);

    expect(friendPhotos.every(({ isOpen }) => isOpen)).toBe(true);
  });
});
