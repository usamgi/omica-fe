import { useMutation } from '@tanstack/react-query';

import { servAgreeTerms } from './member-services';
import type { TermsAgreementRequest } from './member-types';

/**
 * @description 약관 동의를 저장합니다.
 *
 * @remarks 실패 토스트는 `MutationCache`가 띄웁니다. 성공한 뒤 어디로 갈지는 화면이 정합니다.
 * @public
 */
export function useAgreeTerms() {
  return useMutation({
    mutationFn: (body: TermsAgreementRequest) => servAgreeTerms(body),
    meta: { fallbackMessage: '저장하지 못했어요. 다시 시도해 주세요' },
  });
}
