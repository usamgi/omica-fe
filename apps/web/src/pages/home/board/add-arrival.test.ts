import { describe, expect, it } from 'vitest';

import type { BoardPhoto, HomeBoard } from '@/pages/home/home-types';

import { addArrival } from './add-arrival';
import { MAX_FRIEND_PHOTOS } from './board-layout';

const photo = (id: string): BoardPhoto => ({
  id,
  authorName: id,
  photoUrl: `${id}.jpg`,
  isOpen: false,
});

describe('addArrival', () => {
  it('새 사진을 맨 앞에 넣고 나머지는 한 칸씩 뒤로 민다', () => {
    const board: HomeBoard = {
      myPhoto: null,
      friendPhotos: [photo('a'), photo('b')],
      friendCount: 3,
    };

    const next = addArrival(board, photo('new'));

    expect(next.friendPhotos.map(({ id }) => id)).toEqual(['new', 'a', 'b']);
    expect(board.friendPhotos).toHaveLength(2);
  });

  it('칸이 다 차 있으면 가장 오래된 사진이 빠진다', () => {
    const full = Array.from({ length: MAX_FRIEND_PHOTOS }, (_, index) => photo(`p${index}`));
    const board: HomeBoard = { myPhoto: null, friendPhotos: full, friendCount: 60 };

    const next = addArrival(board, photo('new'));

    expect(next.friendPhotos).toHaveLength(MAX_FRIEND_PHOTOS);
    expect(next.friendPhotos[0].id).toBe('new');
    expect(next.friendPhotos.at(-1)?.id).toBe(`p${MAX_FRIEND_PHOTOS - 2}`);
  });
});
