import { apiFetch } from '@/shared/api/api-fetch';

import type { RoomSummaryResponse } from './rooms-types';

/**
 * @description 내가 속한 그룹 목록을 읽습니다.
 *
 * @remarks
 * 서버가 정렬해서 줍니다. 방금 만들거나 들어온 그룹, 즐겨찾기, 많이 공유한 순입니다. 화면은 순서를 바꾸지 않습니다.
 * @public
 */
export function servFetchMyRooms(signal?: AbortSignal) {
  return apiFetch<RoomSummaryResponse[]>('/api/v1/rooms', { signal });
}
