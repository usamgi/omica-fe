import type { BoardPhoto, PhotoGroup } from '@/pages/home/home-types';
import type { PhotoRoomResponse } from '@/services/photos/photo-types';
import { usePhotoRooms } from '@/services/photos/use-photo-rooms';

function toPhotoGroups(rooms: PhotoRoomResponse[]): PhotoGroup[] {
  return rooms.map((room) => ({
    id: room.roomId,
    name: room.name,
    emoji: room.emoji,
    isLocked: !room.isOpen,
    commentCount: room.commentCount,
    reactionCount: room.reactionCount,
  }));
}

/**
 * @description 사진이 올라간 내 그룹을 읽습니다. 내가 공유한 그룹이 먼저입니다.
 *
 * @returns 그룹 목록 `groups`(읽는 중이면 `undefined`)와 보여 줄 그룹이 없을 때만 담기는 읽지 못한 이유 `error`
 * @internal
 */
export function usePhotoGroups(photo: BoardPhoto) {
  const { data, error } = usePhotoRooms(photo.id, toPhotoGroups, !photo.groups);

  const groups = photo.groups ?? data;

  return { groups, error: groups ? null : error };
}
