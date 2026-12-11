import { describe, expect, it } from 'vitest';

import type { RoomSummaryResponse } from '@/services/rooms/rooms-types';

import {
  countGroups,
  describeToday,
  filterGroups,
  type GroupSummary,
  sortGroups,
  toGroupSummary,
} from './group-list';

function makeGroup(overrides: Partial<GroupSummary> & Pick<GroupSummary, 'id'>): GroupSummary {
  return { name: overrides.id, isFavorite: false, isOpen: false, members: [], ...overrides };
}

const WITH_PHOTO = { id: 'a', name: '서현', photo: 'a.jpg' };
const WITHOUT_PHOTO = { id: 'b', name: '유진' };

describe('filterGroups', () => {
  const groups = [
    makeGroup({ id: 'open', isOpen: true }),
    makeGroup({ id: 'locked', isOpen: false }),
  ];

  it('전체는 모든 그룹을 돌려준다', () => {
    expect(filterGroups(groups, 'all').map((group) => group.id)).toEqual(['open', 'locked']);
  });

  it('열림은 내가 올려 열린 그룹만 돌려준다', () => {
    expect(filterGroups(groups, 'open').map((group) => group.id)).toEqual(['open']);
  });

  it('잠김은 내가 아직 안 올린 그룹만 돌려준다', () => {
    expect(filterGroups(groups, 'locked').map((group) => group.id)).toEqual(['locked']);
  });

  it('그룹이 없으면 빈 목록을 돌려준다', () => {
    expect(filterGroups([], 'open')).toEqual([]);
  });
});

describe('countGroups', () => {
  it('전체, 열림, 잠김 그룹 수를 센다', () => {
    const groups = [
      makeGroup({ id: '1', isOpen: true }),
      makeGroup({ id: '2', isOpen: true }),
      makeGroup({ id: '3', isOpen: false }),
    ];

    expect(countGroups(groups)).toEqual({ all: 3, open: 2, locked: 1 });
  });

  it('그룹이 없으면 모두 0이다', () => {
    expect(countGroups([])).toEqual({ all: 0, open: 0, locked: 0 });
  });
});

describe('sortGroups', () => {
  it('즐겨찾기 그룹을 위로 올리고, 나머지는 받은 순서를 지킨다', () => {
    const groups = [
      makeGroup({ id: '최근' }),
      makeGroup({ id: '즐겨찾기1', isFavorite: true }),
      makeGroup({ id: '오래전' }),
      makeGroup({ id: '즐겨찾기2', isFavorite: true }),
    ];

    expect(sortGroups(groups).map((group) => group.id)).toEqual([
      '즐겨찾기1',
      '즐겨찾기2',
      '최근',
      '오래전',
    ]);
  });

  it('그룹이 없으면 빈 목록이다', () => {
    expect(sortGroups([])).toEqual([]);
  });
});

describe('toGroupSummary', () => {
  it('서버 그룹을 카드 모양으로 바꾸고, 오늘 올린 멤버만 사진을 둔다', () => {
    const room: RoomSummaryResponse = {
      roomId: 'r-1',
      name: '대학 동기',
      emoji: '🐣',
      memberCount: 2,
      maxMembers: 10,
      uploadedToday: true,
      isOpen: true,
      todayUploadedCount: 1,
      newReactionCount: 0,
      members: [
        {
          memberId: 'm-1',
          nickname: '유진',
          profileImageUrl: null,
          uploadedToday: true,
          uploadedAt: '2026-12-12T03:00:00Z',
          thumbnailUrl: 'https://cdn.example.com/yujin.jpg',
          isOpen: true,
        },
        {
          memberId: 'm-2',
          nickname: '상은',
          profileImageUrl: null,
          uploadedToday: false,
          uploadedAt: null,
          thumbnailUrl: null,
          isOpen: false,
        },
      ],
      isFavorite: true,
      shareCount: 3,
      joinedAt: '2026-12-01T00:00:00Z',
      createdAt: '2026-12-01T00:00:00Z',
    };

    expect(toGroupSummary(room)).toEqual({
      id: 'r-1',
      name: '대학 동기',
      isFavorite: true,
      isOpen: true,
      members: [
        { id: 'm-1', name: '유진', photo: 'https://cdn.example.com/yujin.jpg' },
        { id: 'm-2', name: '상은' },
      ],
    });
  });
});

describe('describeToday', () => {
  it('아무도 안 올렸으면 아직 아무도 안 올렸다고 쓴다', () => {
    expect(describeToday(makeGroup({ id: 'g', members: [WITHOUT_PHOTO] }))).toBe(
      '아직 아무도 안 올렸어요',
    );
  });

  it('잠긴 그룹은 올린 인원만 쓴다', () => {
    expect(describeToday(makeGroup({ id: 'g', members: [WITH_PHOTO, WITHOUT_PHOTO] }))).toBe(
      '1명 올렸어요',
    );
  });

  it('열린 그룹은 열렸다는 말을 앞에 붙인다', () => {
    expect(
      describeToday(makeGroup({ id: 'g', isOpen: true, members: [WITH_PHOTO, WITHOUT_PHOTO] })),
    ).toBe('열렸어요 · 1명 올렸어요');
  });
});
