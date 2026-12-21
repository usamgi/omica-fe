import { useQuery } from '@tanstack/react-query';

import { missionQueries } from './queries';

/** 오늘의 미션. 읽는 중이거나 실패하면 `data`가 없습니다. */
export function useTodayMission() {
  return useQuery(missionQueries.today());
}
