import { queryOptions } from '@tanstack/react-query';

import { PHOTO_URL_CACHE } from '@/services/photo-url-cache';

import { servFetchHomeBoard } from './home-services';

/** 친구가 언제든 올려서 홈에 다시 들어오면 새로 읽습니다. */
const BOARD_STALE_TIME_MS = 30_000;

/** 홈 도메인의 쿼리 */
export const homeQueries = {
  board: () =>
    queryOptions({
      queryKey: ['home', 'board'] as const,
      queryFn: ({ signal }) => servFetchHomeBoard(signal),
      staleTime: BOARD_STALE_TIME_MS,
      ...PHOTO_URL_CACHE,
    }),
};
