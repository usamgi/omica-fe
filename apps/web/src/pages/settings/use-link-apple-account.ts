import type { AppLoginEvent } from '@mission/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef } from 'react';

import { postLoginRequest, subscribeAppLogin } from '@/pages/login/app-login';
import { servLinkAppSocialAccount } from '@/services/members/member-services';
import { membersQueries } from '@/services/members/queries';
import { ApiError } from '@/shared/api/api-fetch';
import type { ProviderToken } from '@/shared/api/auth-api';
import { useToast } from '@/shared/ui/toast';

const LINKED_MESSAGE = '애플 계정을 연동했어요';
const FAILED_MESSAGE = '계정을 연동하지 못했어요. 다시 시도해 주세요';

/** 서버가 연동을 거절한 이유마다 띄울 안내 */
function linkErrorMessage(error: Error) {
  if (!(error instanceof ApiError)) return FAILED_MESSAGE;
  if (error.code === 'SOCIAL_ALREADY_LINKED') return '이미 다른 계정에 연결된 애플 계정이에요';
  if (error.code === 'EMAIL_REQUIRED') return '이메일 제공에 동의해야 연동할 수 있어요';
  return FAILED_MESSAGE;
}

/**
 * @description iOS 앱의 Apple 로그인으로 애플 계정을 내 계정에 연결하는 함수를 돌려줍니다.
 *
 * @remarks
 * 앱에 Apple 로그인을 요청하고, 앱이 준 토큰으로 서버에 연결합니다. 연결하면 계정 목록을 다시 읽고 토스트로 알립니다.
 * 이 화면이 마지막으로 요청한 결과만 받습니다. 사용자가 Apple 창을 닫으면 아무것도 알리지 않습니다.
 * @internal
 */
export function useLinkAppleAccount() {
  const showToast = useToast();
  const queryClient = useQueryClient();
  const lastSession = useRef<string | null>(null);
  const { mutate, isPending } = useMutation({
    mutationFn: (token: ProviderToken) => servLinkAppSocialAccount(token),
    meta: { isSilent: true },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: membersQueries.socialAccounts().queryKey });
      showToast(LINKED_MESSAGE);
    },
    onError: (error) => showToast(linkErrorMessage(error), { hasCheck: false }),
  });

  const handleEvent = useEffectEvent((event: AppLoginEvent) => {
    if (event.session !== lastSession.current) return;
    lastSession.current = null;

    if (event.type === 'success' && event.provider === 'apple') {
      mutate({
        provider: 'apple',
        identityToken: event.identityToken,
        authorizationCode: event.authorizationCode,
      });
    } else if (event.type === 'failed') {
      showToast(FAILED_MESSAGE, { hasCheck: false });
    }
  });

  useEffect(() => subscribeAppLogin((event) => handleEvent(event)), []);

  return () => {
    if (isPending) return;
    const session = String(Date.now());
    lastSession.current = session;
    postLoginRequest({ type: 'social-login', session, provider: 'apple' });
  };
}
