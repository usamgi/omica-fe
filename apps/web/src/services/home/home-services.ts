import { apiFetch } from '@/shared/api/api-fetch';

import type { HomeBoardResponse } from './home-types';

/**
 * @description 오늘의 단어, 내 사진, 친구 사진을 한 번에 읽습니다.
 * @throws {ApiError} 가입을 마치지 않은 토큰이면 `FORBIDDEN`
 * @public
 */
export function servFetchHomeBoard(signal?: AbortSignal) {
  return apiFetch<HomeBoardResponse>('/api/v1/home/board', { signal });
}
