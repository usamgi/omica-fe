import { queryOptions } from '@tanstack/react-query';

import { servFetchHomeBoard } from './home-services';

/** 친구가 언제든 올려서 홈에 다시 들어오면 새로 읽습니다. */
const BOARD_STALE_TIME_MS = 30_000;

/** 사진 서명 URL이 만료되기 전에 새로 받습니다. 아래 보관 시간과 합쳐 서명 URL의 최소 수명(1시간)보다 짧아야 합니다. */
const PHOTO_URL_REFRESH_MS = 20 * 60_000;

/** 위 간격과 합쳐 50분이라 만료된 사진 주소를 다시 보여 주지 않습니다. */
const PHOTO_URL_GC_TIME_MS = 30 * 60_000;

/** 홈 도메인의 쿼리 */
export const homeQueries = {
  board: () =>
    queryOptions({
      queryKey: ['home', 'board'] as const,
      queryFn: ({ signal }) => servFetchHomeBoard(signal),
      staleTime: BOARD_STALE_TIME_MS,
      refetchInterval: PHOTO_URL_REFRESH_MS,
      gcTime: PHOTO_URL_GC_TIME_MS,
    }),
};
