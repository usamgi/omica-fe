import { toGroupSections } from '@/pages/camera/share-step';
import type { HomeBoardResponse } from '@/services/home/home-types';
import type { RoomSummaryResponse } from '@/services/rooms/rooms-types';

/**
 * @description 홈 보드에서 다른 그룹에도 올릴 오늘 내 사진을 꺼냅니다. 아직 안 올렸으면 `null`입니다.
 * @internal
 */
export function toMyTodayPhoto({ myPhoto }: HomeBoardResponse) {
  return (
    myPhoto && {
      id: myPhoto.photoId,
      photoUrl: myPhoto.thumbnailUrl,
      caption: myPhoto.caption ?? '',
    }
  );
}

/**
 * @description 내 그룹을 공유 화면의 두 묶음과, 오늘 이미 올린 그룹, 더 올릴 수 있는 그룹으로 나눕니다.
 *
 * @remarks
 * 오늘 다른 사진을 올린 그룹도 이미 올린 그룹입니다. 서버가 그룹마다 하루 한 장만 받습니다.
 * @internal
 */
export function toAddableGroups(rooms: RoomSummaryResponse[]) {
  const idsOf = (isUploaded: boolean) =>
    rooms.filter((room) => room.uploadedToday === isUploaded).map(({ roomId }) => roomId);

  return { sections: toGroupSections(rooms), uploadedIds: idsOf(true), addableIds: idsOf(false) };
}
