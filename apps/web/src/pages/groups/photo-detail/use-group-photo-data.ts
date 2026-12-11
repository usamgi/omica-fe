import { useState } from 'react';

import { useRoomDayPhotos } from '@/services/photos/use-room-day-photos';

import { toGroupPhotoData } from './group-photo-mapper';

/**
 * @description 사진 상세가 그릴 그룹의 그날 사진을 서버에서 읽어 화면 모양으로 돌려줍니다.
 *
 * @remarks
 * "N분 전"은 화면을 연 시각을 기준으로 만듭니다. 그리는 동안 문구가 바뀌지 않습니다.
 * @returns 화면 모양 `data`(다 읽기 전에는 없음), 읽는 중인지 `isPending`, 실패한 에러 `error`
 */
export function useGroupPhotoData(groupId: string, date: string) {
  const [openedAt] = useState(Date.now);
  const { data, isPending, error } = useRoomDayPhotos(groupId, date);

  return { data: data && toGroupPhotoData(data, openedAt), isPending, error };
}
