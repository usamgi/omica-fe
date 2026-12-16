import { useMutation } from '@tanstack/react-query';

import { getSocialLinkUrl } from '@/shared/api/auth-api';
import type { ServerSocialProvider } from '@/shared/auth/social-provider';
import { redirectTo } from '@/shared/lib/redirect-to';

import { servCreateLinkToken } from './member-services';

/**
 * @description 소셜 계정을 더 연결하러 소셜 로그인으로 넘어갑니다.
 *
 * @remarks
 * 1회용 연동 토큰을 받아 백엔드 소셜 로그인 주소로 이 창을 보냅니다. 연동을 마치면 `/oauth/callback`으로 돌아오고, 결과는 그 화면이 알립니다. 토큰을 받지 못하면 `MutationCache`가 실패 토스트를 띄웁니다.
 * @public
 */
export function useLinkSocialAccount() {
  return useMutation({
    mutationFn: async (provider: ServerSocialProvider) => {
      const { linkToken } = await servCreateLinkToken();
      redirectTo(getSocialLinkUrl(provider, linkToken));
    },
    meta: { fallbackMessage: '계정을 연동하지 못했어요. 다시 시도해 주세요' },
  });
}
