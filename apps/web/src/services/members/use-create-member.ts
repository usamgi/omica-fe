import { useMutation } from '@tanstack/react-query';

import { servCreateMember } from './member-services';
import type { MemberCreateRequest } from './member-types';

/**
 * @description 닉네임과 약관 동의로 가입을 마칩니다.
 *
 * @remarks 실패 토스트는 `MutationCache`가 띄웁니다. 이미 가입한 계정(409)은 실패가 아니라 `exists`로 성공합니다. 성공한 뒤 어디로 갈지는 화면이 정합니다.
 * @public
 */
export function useCreateMember() {
  return useMutation({
    mutationFn: (body: MemberCreateRequest) => servCreateMember(body),
    meta: { fallbackMessage: '저장하지 못했어요. 다시 시도해 주세요' },
  });
}
