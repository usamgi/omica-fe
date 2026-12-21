import type { RoomSummaryResponse } from '@/services/rooms/rooms-types';

/** 그룹 카드의 멤버 한 명. 오늘 사진을 올렸으면 `photo`가 있습니다. */
export interface GroupMember {
  id: string;
  name: string;
  photo?: string;
}

/** 그룹 리스트에 보이는 그룹 한 개 */
export interface GroupSummary {
  id: string;
  name: string;
  isFavorite: boolean;
  /** 내가 오늘 사진을 올려 친구들 사진이 열렸는지 */
  isOpen: boolean;
  /** 최근에 올린 사람부터 놓인 멤버 */
  members: GroupMember[];
}

export type GroupFilter = 'all' | 'open' | 'locked';

/** 필터마다 걸러지는 그룹입니다. */
export function filterGroups(groups: readonly GroupSummary[], filter: GroupFilter) {
  if (filter === 'all') return [...groups];
  return groups.filter((group) => group.isOpen === (filter === 'open'));
}

/** 필터 칩에 적는 그룹 수입니다. */
export function countGroups(groups: readonly GroupSummary[]): Record<GroupFilter, number> {
  const openCount = groups.filter((group) => group.isOpen).length;
  return { all: groups.length, open: openCount, locked: groups.length - openCount };
}

/**
 * @description 즐겨찾기 그룹을 위로 올립니다.
 *
 * @remarks 즐겨찾기 안과 밖에서는 서버가 준 순서를 그대로 둡니다.
 */
export function sortGroups(groups: readonly GroupSummary[]) {
  return [...groups].sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite));
}

/**
 * @description 서버의 내 그룹 하나를 카드 모양으로 바꿉니다.
 *
 * @remarks 오늘 올린 멤버만 사진을 둡니다. 순서는 서버가 정렬해 준 그대로입니다.
 */
export function toGroupSummary(room: RoomSummaryResponse): GroupSummary {
  return {
    id: room.roomId,
    name: room.name,
    isFavorite: room.isFavorite,
    isOpen: room.isOpen,
    members: room.members.map((member) => ({
      id: member.memberId,
      name: member.nickname,
      ...(member.uploadedToday && member.thumbnailUrl ? { photo: member.thumbnailUrl } : {}),
    })),
  };
}

/** 카드 이름 아래의 오늘 상태 문구입니다. */
export function describeToday(group: GroupSummary) {
  const uploadedCount = group.members.filter((member) => member.photo).length;
  if (uploadedCount === 0) return '아직 아무도 안 올렸어요';
  return group.isOpen ? `열렸어요 · ${uploadedCount}명 올렸어요` : `${uploadedCount}명 올렸어요`;
}
