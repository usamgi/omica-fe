import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ServerSocialProvider } from '@/shared/auth/social-provider';

import { servDeleteSocialAccount } from './member-services';
import { membersQueries } from './queries';

/**
 * @description 소셜 계정 연결을 끊습니다.
 *
 * @remarks 끊으면 연결된 계정 목록 캐시에서 바로 빼고 서버에서도 다시 읽습니다. 실패 토스트는 `MutationCache`가 띄웁니다.
 * @public
 */
export function useUnlinkSocialAccount() {
  const queryClient = useQueryClient();
  const { queryKey } = membersQueries.socialAccounts();

  return useMutation({
    mutationFn: (provider: ServerSocialProvider) => servDeleteSocialAccount(provider),
    onSuccess: (_result, provider) => {
      queryClient.setQueryData(queryKey, (accounts) =>
        accounts?.filter((account) => account.provider !== provider),
      );
      void queryClient.invalidateQueries({ queryKey });
    },
    meta: { fallbackMessage: '연결을 해제하지 못했어요. 다시 시도해 주세요' },
  });
}
