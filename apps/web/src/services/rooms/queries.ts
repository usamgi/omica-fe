import { queryOptions } from '@tanstack/react-query';

import { PHOTO_URL_CACHE } from '@/services/photo-url-cache';

import { servFetchMyRooms } from './rooms-services';

/** 오늘 올린 인원이 언제든 바뀌어 화면에 다시 들어오면 새로 읽습니다. */
const ROOMS_STALE_TIME_MS = 30_000;

/** 그룹 도메인의 쿼리 */
export const roomsQueries = {
  list: () =>
    queryOptions({
      queryKey: ['rooms', 'list'] as const,
      queryFn: ({ signal }) => servFetchMyRooms(signal),
      staleTime: ROOMS_STALE_TIME_MS,
      ...PHOTO_URL_CACHE,
    }),
};
