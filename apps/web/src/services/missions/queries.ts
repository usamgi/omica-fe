import { queryOptions } from '@tanstack/react-query';

import { servFetchTodayMission } from './mission-services';

/** 미션은 하루에 한 번 바뀝니다. 자정을 넘겨 보내는 경우는 보낼 때 다시 확인합니다. */
const TODAY_MISSION_STALE_TIME_MS = 10 * 60_000;

/** 미션 도메인의 쿼리 */
export const missionQueries = {
  today: () =>
    queryOptions({
      queryKey: ['missions', 'today'] as const,
      queryFn: ({ signal }) => servFetchTodayMission(signal),
      staleTime: TODAY_MISSION_STALE_TIME_MS,
    }),
};
