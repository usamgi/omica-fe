import { useMutation } from '@tanstack/react-query';

import { servWithdraw } from './member-services';

/**
 * @description 회원을 탈퇴합니다.
 *
 * @remarks 성공한 뒤의 화면 이동과 로그인 정리는 부르는 화면이 합니다. 실패 토스트는 `MutationCache`가 띄웁니다.
 * @public
 */
export function useWithdraw() {
  return useMutation({
    mutationFn: servWithdraw,
    meta: { fallbackMessage: '탈퇴하지 못했어요. 다시 시도해 주세요' },
  });
}
