import type { AppLoginEvent, AppLoginProvider, AppLoginResult } from '@mission/shared';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef } from 'react';
import { useNavigate } from 'react-router';

import { ApiError } from '@/shared/api/api-fetch';
import { loginWithProviderToken, type ProviderToken } from '@/shared/api/auth-api';
import { DEFAULT_ERROR_MESSAGE, getErrorMessage } from '@/shared/api/error-message';
import { useToast } from '@/shared/ui/toast';

import { postLoginRequest, subscribeAppLogin } from './app-login';
import { LOGIN_CANCELLED_MESSAGE, LOGIN_FAILED_MESSAGE } from './login-notice';
import type { LoginPageState } from './login-state';
import { useFinishLogin } from './use-finish-login';

function toProviderToken(result: Extract<AppLoginResult, { type: 'success' }>): ProviderToken {
  switch (result.provider) {
    case 'kakao':
      return { provider: 'kakao', accessToken: result.accessToken };
    case 'google':
      return { provider: 'google', idToken: result.idToken };
    case 'apple':
      return {
        provider: 'apple',
        identityToken: result.identityToken,
        authorizationCode: result.authorizationCode,
      };
  }
}

/**
 * @description 앱의 네이티브 SDK로 로그인을 시작하는 함수를 돌려줍니다. 앱이 준 공급자 토큰을 백엔드에서 우리 토큰으로 바꾸고 다음 화면으로 보냅니다.
 *
 * @remarks
 * 앱이 답하지 않을 수 있어 기다리는 동안 버튼을 막지 않습니다. 이 화면이 요청하지 않은 결과는 무시합니다.
 * @internal
 */
export function useAppLogin() {
  const navigate = useNavigate();
  const showToast = useToast();
  const finishLogin = useFinishLogin();
  const lastSession = useRef<string | null>(null);
  // 이메일을 받지 못한 실패는 토스트 대신 팝업이라, 실패 안내를 여기서 한다
  const { mutate, isPending } = useMutation({
    mutationFn: loginWithProviderToken,
    meta: { isSilent: true },
  });

  const showFailure = (error: Error) => {
    if (error instanceof ApiError && error.code === 'EMAIL_REQUIRED') {
      const state: LoginPageState = { isEmailRequired: true };
      void navigate('/login', { replace: true, state });
      return;
    }
    const message = getErrorMessage(error);
    showToast(message === DEFAULT_ERROR_MESSAGE ? LOGIN_FAILED_MESSAGE : message, {
      hasCheck: false,
    });
  };

  const handleEvent = useEffectEvent((event: AppLoginEvent) => {
    if (lastSession.current === null || isPending) return;

    if (event.type === 'success') {
      mutate(toProviderToken(event), { onSuccess: finishLogin, onError: showFailure });
      return;
    }
    // 다시 요청하면 앞선 요청의 취소가 새 로그인 중에 온다. 성공은 어느 요청의 것이든 받는다
    if (event.session !== lastSession.current) return;
    showToast(event.type === 'cancelled' ? LOGIN_CANCELLED_MESSAGE : LOGIN_FAILED_MESSAGE, {
      hasCheck: false,
    });
  });

  useEffect(() => subscribeAppLogin((event) => handleEvent(event)), []);

  return (provider: AppLoginProvider) => {
    if (isPending) return;
    const session = String(Date.now());
    lastSession.current = session;
    postLoginRequest({ type: 'social-login', session, provider });
  };
}
