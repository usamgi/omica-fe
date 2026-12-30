import { queryOptions } from '@tanstack/react-query';

import { toKstDayKey } from '@/shared/lib/date';

import { servFetchTodayMission } from './mission-services';

/** 미션은 하루에 한 번 바뀝니다. 저장해 둔 것이 지난 날 미션이면 이 시간과 상관없이 다시 읽습니다. */
const TODAY_MISSION_STALE_TIME_MS = 10 * 60_000;

/** 미션 도메인의 쿼리 */
export const missionQueries = {
  today: () =>
    queryOptions({
      queryKey: ['missions', 'today'] as const,
      queryFn: ({ signal }) => servFetchTodayMission(signal),
      staleTime: ({ state }) =>
        state.data?.missionDate === toKstDayKey(Date.now()) ? TODAY_MISSION_STALE_TIME_MS : 0,
    }),
};
