import { ApiError, apiFetch } from '@/shared/api/api-fetch';

import type { MemberCreateRequest, MemberCreateResult, MyInfo } from './member-types';

const CONFLICT_STATUS = 409;

/**
 * @description 닉네임과 약관 동의를 한 번에 보내 가입을 마칩니다.
 *
 * @remarks
 * 서버는 약관만 따로 저장하지 않아서, 약관 화면에서 고른 동의를 여기서 함께 보냅니다. 응답 본문은 쓰지 않습니다.
 * 이미 가입을 마친 계정이면 409(`RESOURCE_ALREADY_EXISTS`)가 오는데, 실패가 아니라 `exists`로 돌려줍니다. 그래야 실패 토스트 없이 홈으로 보낼 수 있습니다.
 * @public
 */
export async function servCreateMember(body: MemberCreateRequest): Promise<MemberCreateResult> {
  try {
    await apiFetch<unknown>('/api/v1/members', { method: 'POST', body });
    return 'created';
  } catch (error) {
    if (error instanceof ApiError && error.status === CONFLICT_STATUS) return 'exists';
    throw error;
  }
}

/**
 * @description 내 정보를 읽습니다.
 *
 * @remarks 가입을 마치지 않았으면 403, 토큰이 만료돼 재발급도 실패하면 401 `ApiError`를 던집니다.
 * @public
 */
export function servGetMyInfo() {
  return apiFetch<MyInfo>('/api/v1/members/me');
}
