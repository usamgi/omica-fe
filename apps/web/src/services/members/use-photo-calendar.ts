import { useQuery } from '@tanstack/react-query';

import type { PhotoCalendarResponse } from './member-types';
import { membersQueries } from './queries';

/** 내 사진 달력의 한 달을 읽어 `select`로 화면 모양으로 바꿉니다. `select`는 모듈 위에 둔 함수를 넘깁니다. */
export function usePhotoCalendar<Data>(
  year: number,
  month: number,
  select: (response: PhotoCalendarResponse) => Data,
) {
  return useQuery({ ...membersQueries.photoCalendar(year, month), select });
}
