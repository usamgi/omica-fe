import { apiFetch } from '@/shared/api/api-fetch';

import type { MemberCreateRequest, MyInfo, TermsAgreementRequest } from './member-types';

/**
 * @description 가입 중인 내 약관 동의를 저장합니다.
 *
 * @remarks 백엔드 API가 아직 예정 단계라 응답 본문은 쓰지 않습니다. 명세가 확정되면 응답 타입을 붙입니다.
 * @public
 */
export async function servAgreeTerms(body: TermsAgreementRequest) {
  await apiFetch<unknown>('/api/v1/members/me/terms', { method: 'POST', body });
}

/**
 * @description 닉네임을 정해 가입을 마칩니다.
 *
 * @remarks 백엔드 API가 아직 예정 단계라 응답 본문은 쓰지 않습니다. 명세가 확정되면 응답 타입을 붙입니다.
 * @public
 */
export async function servCreateMember(body: MemberCreateRequest) {
  await apiFetch<unknown>('/api/v1/members', { method: 'POST', body });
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
