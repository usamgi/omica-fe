import type { HomeBoardResponse } from '@/services/home/home-types';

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
