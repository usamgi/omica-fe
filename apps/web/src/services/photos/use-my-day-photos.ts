import { useQuery } from '@tanstack/react-query';

import type { MyPhotoPageResponse } from './photo-types';
import { photoQueries } from './queries';

/**
 * @description 그날 올린 내 사진을 읽어 `select`로 화면 모양으로 바꿉니다.
 *
 * @param enabled 날짜가 `YYYY-MM-DD` 모양일 때만 `true`로 넘겨, 잘못된 주소로 서버에 묻지 않습니다.
 * @remarks `select`는 렌더마다 새로 만들지 않도록 모듈 위에 둔 함수를 넘깁니다.
 */
export function useMyDayPhotos<Data>(
  date: string,
  select: (response: MyPhotoPageResponse) => Data,
  enabled: boolean,
) {
  return useQuery({ ...photoQueries.mineOfDay(date), select, enabled });
}
