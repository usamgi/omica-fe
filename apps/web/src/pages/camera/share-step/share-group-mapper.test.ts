import { describe, expect, it } from 'vitest';

import type { RoomSummaryResponse } from '@/services/rooms/rooms-types';

import { toGroupSections } from './share-group-mapper';

const room = (roomId: string, isFavorite: boolean): RoomSummaryResponse => ({
  roomId,
  name: `${roomId} 이름`,
  isFavorite,
  todayUploadedCount: 3,
});

describe('toGroupSections', () => {
  it('서버 필드를 공유 그룹 모양으로 바꾼다', () => {
    const { others } = toGroupSections([room('r1', false)]);

    expect(others).toEqual([{ id: 'r1', name: 'r1 이름', isFavorite: false, todayCount: 3 }]);
  });

  it('즐겨찾기를 나누고 서버 순서를 지킨다', () => {
    const { favorites, others } = toGroupSections([
      room('r1', false),
      room('r2', true),
      room('r3', true),
    ]);

    expect(favorites.map(({ id }) => id)).toEqual(['r2', 'r3']);
    expect(others.map(({ id }) => id)).toEqual(['r1']);
  });
});
