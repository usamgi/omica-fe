import { apiFetch } from '@/shared/api/api-fetch';

import type { BlockedMemberResponse } from './block-types';

/**
 * @description 내가 차단한 사람을 최근에 차단한 순으로 읽습니다.
 * @public
 */
export function servGetBlockedMembers(signal?: AbortSignal) {
  return apiFetch<BlockedMemberResponse[]>('/api/v1/blocks', { signal });
}

/**
 * @description 차단을 풉니다. 차단하지 않은 사람이어도 성공합니다.
 * @public
 */
export function servDeleteBlock(memberId: string) {
  return apiFetch<void>(`/api/v1/blocks/${memberId}`, { method: 'DELETE' });
}
