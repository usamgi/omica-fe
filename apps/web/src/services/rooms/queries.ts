import { queryOptions } from '@tanstack/react-query';

import { servFetchMyRooms } from './rooms-services';

/** 오늘 올린 인원이 언제든 바뀌어 화면에 다시 들어오면 새로 읽습니다. */
const ROOMS_STALE_TIME_MS = 30_000;

/** 멤버 썸네일이 서명 URL이라 만료되기 전에 새로 받습니다. 아래 보관 시간과 합쳐 서명 URL의 최소 수명(1시간)보다 짧아야 합니다. */
const PHOTO_URL_REFRESH_MS = 20 * 60_000;

/** 위 간격과 합쳐 50분이라 만료된 사진 주소를 다시 보여 주지 않습니다. */
const PHOTO_URL_GC_TIME_MS = 30 * 60_000;

/** 그룹 도메인의 쿼리 */
export const roomsQueries = {
  list: () =>
    queryOptions({
      queryKey: ['rooms', 'list'] as const,
      queryFn: ({ signal }) => servFetchMyRooms(signal),
      staleTime: ROOMS_STALE_TIME_MS,
      refetchInterval: PHOTO_URL_REFRESH_MS,
      gcTime: PHOTO_URL_GC_TIME_MS,
    }),
};
