import type { HomeBoardResponse, PreviewResponse } from '@/services/home/home-types';

import type { BoardReaction, HomeBoard, TodayMission } from './home-types';

/** 내 칸의 이름표. 가짜 데이터의 내 사진과 같습니다. */
const MY_NAME = '나';

/** `type`과 값의 짝이 맞지 않는 항목은 뺍니다. */
function toReaction(preview: PreviewResponse): BoardReaction | null {
  if (preview.type === 'REACTION' && preview.emoji) {
    return { kind: 'emoji', emoji: preview.emoji, groupId: preview.roomId };
  }
  if (preview.type === 'COMMENT' && preview.text) {
    return { kind: 'comment', text: preview.text, groupId: preview.roomId };
  }

  return null;
}

/**
 * @description 서버의 반응 미리보기를 화면의 반응으로 바꿉니다.
 *
 * @remarks
 * `previews`가 없으면 반응이 없는 것으로 봅니다. 백엔드가 이 필드를 바꾸는 중에 빠져도 홈 전체가 실패 화면이 되지 않고 뿅만 뜨지 않습니다.
 */
function toReactions(previews: PreviewResponse[] | undefined) {
  return (previews ?? []).map(toReaction).filter((reaction) => reaction !== null);
}

/**
 * @description 홈 보드 응답을 프레임 보드 모양으로 바꿉니다.
 *
 * @remarks
 * 친구 사진은 서버 순서(최근 순)를 그대로 두고, 눌렀을 때 서버가 고른 대표 그룹으로 들어갑니다. 내 사진은 오늘 올린 그룹 중 첫 그룹으로 들어갑니다.
 * @internal
 */
export function toHomeBoard(response: HomeBoardResponse): HomeBoard {
  const { myPhoto, friendPhotos, friendCount, missionDate } = response;

  return {
    myPhoto: myPhoto
      ? {
          id: myPhoto.photoId,
          authorName: MY_NAME,
          photoUrl: myPhoto.thumbnailUrl,
          isOpen: true,
          reactions: toReactions(myPhoto.previews),
          groupId: myPhoto.rooms.find((room) => room.shared)?.roomId,
          groupCount: myPhoto.rooms.filter((room) => room.shared).length,
          canAddGroup: myPhoto.rooms.some((room) => !room.shared),
        }
      : null,
    friendPhotos: friendPhotos.map((photo) => ({
      id: photo.photoId,
      authorName: photo.authorName,
      photoUrl: photo.thumbnailUrl,
      isOpen: photo.isOpen,
      reactions: toReactions(photo.previews),
      groupId: photo.roomId,
      groupCount: photo.roomNames?.length ?? 1,
    })),
    friendCount,
    missionDate,
  };
}

/** 오늘의 키워드. 오늘 미션이 없으면 `null`입니다. */
export function toTodayMission(response: HomeBoardResponse): TodayMission | null {
  return response.word === null ? null : { word: response.word };
}
