import { describe, expect, it } from 'vitest';

import type { HomeBoard } from '@/pages/home/home-types';

import { isSentShotOfDay, withSentShot } from './with-sent-shot';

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

  it('보낸 사진으로 바꿔 그려도 서버가 준 내 사진의 id와 그룹, 반응은 남긴다', () => {
    const reactions = [{ kind: 'emoji', emoji: '🔥', groupId: 'g-1' }] as const;
    const withMine: HomeBoard = {
      ...BOARD,
      myPhoto: {
        id: 'p-me',
        authorName: '나',
        photoUrl: 'me.jpg',
        isOpen: true,
        reactions: [...reactions],
        groupId: 'g-1',
      },
    };

    expect(withSentShot(withMine, 'blob:sent', true).myPhoto).toMatchObject({
      id: 'p-me',
      groupId: 'g-1',
      reactions,
    });
  });

  it('열기 전에는 친구 사진을 모두 닫아 둔다', () => {
    const { friendPhotos } = withSentShot(BOARD, 'blob:sent', false);

    expect(friendPhotos.map(({ isOpen }) => isOpen)).toEqual([false, false]);
  });

  it('열어도 서버가 가린 사진은 가린 채로 둔다', () => {
    const { friendPhotos } = withSentShot(BOARD, 'blob:sent', true);

    expect(friendPhotos.map(({ isOpen }) => isOpen)).toEqual([false, true]);
  });
});

describe('isSentShotOfDay', () => {
  it('보드의 미션 날짜와 같은 날 보낸 사진이면 그린다', () => {
    expect(isSentShotOfDay('2026-12-15', '2026-12-15')).toBe(true);
  });

  it('자정이 지나 보드가 다음 날로 바뀌면 어제 보낸 사진을 그리지 않는다', () => {
    expect(isSentShotOfDay('2026-12-15', '2026-12-16')).toBe(false);
  });

  it('가짜 보드처럼 미션 날짜가 없으면 그린다', () => {
    expect(isSentShotOfDay('2026-12-15', undefined)).toBe(true);
  });
});
