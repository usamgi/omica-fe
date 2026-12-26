import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { FROM_INVITE_LINK_STATE } from '@/pages/group-join/invite-code';
import { pendingInvite } from '@/pages/group-join/pending-invite';
import type { LoginPageState } from '@/pages/login/login-state';
import { TERMS_FROM_LOGIN_STATE } from '@/pages/terms/from-login';
import { exchangeLoginCode } from '@/shared/api/auth-api';
import {
  SOCIAL_PROVIDER_NAMES,
  toSocialProvider,
  type SocialProvider,
} from '@/shared/auth/social-provider';
import { tokenStorage } from '@/shared/auth/token-storage';
import { useToast } from '@/shared/ui/toast';

/** 백엔드가 소셜 로그인 뒤 일회용 코드를 붙여 돌려보내는 쿼리 이름 */
const LOGIN_CODE_PARAM = 'code';
/** 계정 추가 연동 뒤 붙는 결과(`SUCCESS`, `ALREADY_LINKED`, `FAILED`)와 공급자(`KAKAO`, `GOOGLE`) */
const LINK_RESULT_PARAM = 'linkResult';
const LINK_PROVIDER_PARAM = 'provider';
/** 실패하면 코드 대신 붙는 이유. 아래 둘 말고도 공급자 오류 코드나 `login_failed`가 온다 */
const ERROR_PARAM = 'error';
const EMAIL_REQUIRED_ERROR = 'email_required';
const ACCESS_DENIED_ERROR = 'access_denied';

/** 연동 결과마다 설정 화면에 띄울 토스트 */
function linkResultToast(result: string, provider: SocialProvider | null, error: string | null) {
  if (error === EMAIL_REQUIRED_ERROR) {
    return { message: '이메일 제공에 동의해야 연동할 수 있어요', hasCheck: false };
  }
  const name = provider ? SOCIAL_PROVIDER_NAMES[provider] : '소셜';
  if (result === 'SUCCESS') return { message: `${name} 계정을 연동했어요`, hasCheck: true };
  if (result === 'ALREADY_LINKED') {
    return { message: `이미 다른 계정에 연결된 ${name} 계정이에요`, hasCheck: false };
  }
  return { message: '계정을 연동하지 못했어요. 다시 시도해 주세요', hasCheck: false };
}

/**
 * @description 소셜 로그인을 마치고 돌아오는 화면. 주소의 일회용 코드를 토큰으로 바꾼 뒤 다음 화면으로 보냅니다.
 *
 * @remarks 설정에서 계정을 더 연결하고 돌아왔으면(`linkResult`) 결과를 토스트로 알리고 설정으로 돌아갑니다. 로그인이면 새 회원은 약관 동의로, 기존 회원은 홈으로 갑니다. 초대 링크로 들어와 로그인했으면 홈 대신 그룹 참여 확인으로 갑니다. 실패하면 이유를 토스트로 알리고 로그인으로 돌아가며, 이메일을 받지 못했으면 토스트 대신 로그인 화면의 팝업으로 안내합니다.
 * @name OAuthCallbackPage
 */
export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const [searchParams] = useSearchParams();
  const code = searchParams.get(LOGIN_CODE_PARAM);
  const error = searchParams.get(ERROR_PARAM);
  const linkResult = searchParams.get(LINK_RESULT_PARAM);
  const linkProvider = toSocialProvider(searchParams.get(LINK_PROVIDER_PARAM));
  // 일회용 코드라 개발 모드에서 effect가 두 번 돌아도 한 번만 보낸다
  const hasExchanged = useRef(false);

  useEffect(() => {
    if (hasExchanged.current) return;
    hasExchanged.current = true;

    const failLogin = (message = '로그인하지 못했어요. 다시 시도해 주세요') => {
      showToast(message, { hasCheck: false });
      void navigate('/login', { replace: true });
    };

    // 계정 추가 연동은 이미 로그인한 채로 다녀와서, 토큰은 그대로 두고 설정으로 돌아간다.
    // 소셜 로그인 페이지에서 새로 열린 화면이라, 뒤로 가기가 그 페이지로 가지 않게 첫 화면으로 표시한다
    if (linkResult) {
      const { message, hasCheck } = linkResultToast(linkResult, linkProvider, error);
      showToast(message, { hasCheck });
      void navigate('/settings', { replace: true, state: { isFirstScreen: true } });
      return;
    }

    if (error === EMAIL_REQUIRED_ERROR) {
      const state: LoginPageState = { isEmailRequired: true };
      void navigate('/login', { replace: true, state });
      return;
    }

    if (error === ACCESS_DENIED_ERROR) {
      failLogin('로그인을 취소했어요');
      return;
    }

    if (error || !code) {
      failLogin();
      return;
    }

    exchangeLoginCode(code)
      .then(({ accessToken, refreshToken, isNewMember }) => {
        tokenStorage.save({ accessToken, refreshToken });
        if (isNewMember) {
          void navigate('/terms', { replace: true, state: TERMS_FROM_LOGIN_STATE });
        } else {
          const invitePath = pendingInvite.takeConfirmPath();
          if (invitePath) {
            void navigate(invitePath, { replace: true, state: FROM_INVITE_LINK_STATE });
          } else {
            void navigate('/home', { replace: true });
          }
        }
      })
      .catch(() => failLogin());
  }, [code, error, linkResult, linkProvider, navigate, showToast]);

  return (
    <main className="flex h-full items-center justify-center bg-grey-50">
      <p role="status" className="text-body-s-medium text-grey-500">
        로그인하는 중이에요
      </p>
    </main>
  );
}
