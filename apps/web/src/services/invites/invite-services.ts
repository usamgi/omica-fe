import { apiFetch } from '@/shared/api/api-fetch';

import type { InviteDetail, InviteJoinRequest, InviteJoinResponse } from './invite-types';

/**
 * @description 초대 코드로 참여할 그룹을 읽습니다.
 *
 * @remarks 쓸 수 없는 코드여도 `isValid`, `isFull`, `isJoined`로 알려 줍니다. 화면이 그 값을 보고 안내합니다.
 * @public
 */
export function servFetchInvite(code: string, signal?: AbortSignal) {
  return apiFetch<InviteDetail>(`/api/v1/invites/${encodeURIComponent(code)}`, { signal });
}

/**
 * @description 초대 코드의 그룹에 그 그룹에서 쓸 닉네임으로 들어갑니다.
 * @public
 */
export function servJoinInvite(code: string, body: InviteJoinRequest) {
  return apiFetch<InviteJoinResponse>(`/api/v1/invites/${encodeURIComponent(code)}/join`, {
    method: 'POST',
    body,
  });
}
