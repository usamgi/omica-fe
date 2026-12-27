import { useState } from 'react';
import { useParams } from 'react-router';

import type { MyInfo } from '@/services/members/member-types';
import { useMyInfo } from '@/services/members/use-my-info';
import { useRoomDayPhotos } from '@/services/photos/use-room-day-photos';

import { toGroupPhotoData } from './group-photo-mapper';

/** 내 정보를 읽기 전이나 실패하면 쓰는 빈 값 */
const UNKNOWN_ME = { memberId: '', avatarUrl: '' };

function selectMe(info: MyInfo) {
  return { memberId: info.memberId, avatarUrl: info.profileImageUrl ?? '' };
}

/**
 * @description 사진 상세가 그릴 그룹의 그날 사진을 서버에서 읽어 화면 모양으로 돌려줍니다.
 *
 * @remarks
 * 주소의 `photoId`가 든 목록을 기다립니다. 사진을 새로 올린 뒤 캐시에 남은 옛 목록으로 "찾을 수 없어요"를 보이지 않으려는 것입니다. "N분 전"은 화면을 연 시각을 기준으로 만듭니다. 내 회원 id와 프로필 사진은 내 정보에서 받고, 읽기 전이나 실패하면 비워 둡니다.
 * @returns 화면 모양 `data`(다 읽기 전에는 없음), 읽는 중인지 `isPending`, 실패한 에러 `error`
 */
export function useGroupPhotoData(groupId: string, date: string) {
  const { photoId = '' } = useParams();
  const [openedAt] = useState(Date.now);
  const { data, isPending, error } = useRoomDayPhotos(groupId, date, photoId);
  const my = useMyInfo(selectMe).data ?? UNKNOWN_ME;

  return { data: data && toGroupPhotoData(data, openedAt, my), isPending, error };
}
