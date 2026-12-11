import type { HomeBoardResponse } from '@/services/home/home-types';

import type { HomeBoard, TodayMission } from './home-types';

/** 내 칸의 이름표. 가짜 데이터의 내 사진과 같습니다. */
const MY_NAME = '나';

/** 홈 보드 응답을 프레임 보드 모양으로 바꿉니다. 친구 사진은 서버 순서(최근 순)를 그대로 둡니다. */
export function toHomeBoard(response: HomeBoardResponse): HomeBoard {
  const { myPhoto, friendPhotos, friendCount } = response;

  return {
    myPhoto: myPhoto
      ? { id: myPhoto.photoId, authorName: MY_NAME, photoUrl: myPhoto.thumbnailUrl, isOpen: true }
      : null,
    friendPhotos: friendPhotos.map((photo) => ({
      id: photo.photoId,
      authorName: photo.authorName,
      photoUrl: photo.thumbnailUrl,
      isOpen: photo.isOpen,
    })),
    friendCount,
  };
}

/** 오늘의 단어. 오늘 미션이 없으면 `null`입니다. */
export function toTodayMission(response: HomeBoardResponse): TodayMission | null {
  return response.word === null ? null : { word: response.word };
}
