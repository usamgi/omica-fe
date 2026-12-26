import type { RoomSummaryResponse } from '@/services/rooms/rooms-types';

import { type GroupSections, splitGroups } from './group-order';

/** 그룹 목록 응답을 공유 화면의 두 묶음으로 바꿉니다. 서버 순서를 그대로 둡니다. */
export function toGroupSections(rooms: RoomSummaryResponse[]): GroupSections {
  return splitGroups(
    rooms.map((room) => ({
      id: room.roomId,
      name: room.name,
      emoji: room.emoji,
      isFavorite: room.isFavorite,
      isSent: room.uploadedToday,
    })),
  );
}
