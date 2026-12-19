import { apiFetch } from '@/shared/api/api-fetch';

import type { MissionResponse } from './mission-types';

/**
 * @description 오늘의 단어와 사진을 보낼 때 쓰는 미션 id를 읽습니다.
 * @throws {ApiError} 오늘 미션이 없으면 `RESOURCE_NOT_FOUND`
 * @public
 */
export function servFetchTodayMission(signal?: AbortSignal) {
  return apiFetch<MissionResponse>('/api/v1/missions/today', { signal });
}

/**
 * @description 오늘 키워드 등장 인터랙션을 봤다고 남깁니다. 여러 번 불러도 결과가 같습니다.
 * @public
 */
export function servMarkTodayMissionSeen() {
  return apiFetch<void>('/api/v1/missions/today/seen', { method: 'PATCH' });
}
