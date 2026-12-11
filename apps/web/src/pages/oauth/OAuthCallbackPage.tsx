import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router';

import { FROM_INVITE_LINK_STATE } from '@/pages/group-join/invite-code';
import { pendingInvite } from '@/pages/group-join/pending-invite';
import { TERMS_FROM_LOGIN_STATE } from '@/pages/terms/from-login';
import { exchangeLoginCode } from '@/shared/api/auth-api';
import { tokenStorage } from '@/shared/auth/token-storage';
import { useToast } from '@/shared/ui/toast';

/** 백엔드가 소셜 로그인 뒤 일회용 코드를 붙여 돌려보내는 쿼리 이름 */
const LOGIN_CODE_PARAM = 'code';

/**
 * @description 소셜 로그인을 마치고 돌아오는 화면. 주소의 일회용 코드를 토큰으로 바꾼 뒤 다음 화면으로 보냅니다.
 *
 * @remarks 새 회원은 약관 동의로, 기존 회원은 홈으로 갑니다. 초대 링크로 들어와 로그인했으면 홈 대신 그룹 참여 확인으로 갑니다. 실패하면 토스트를 띄우고 로그인으로 돌아갑니다.
 * @name OAuthCallbackPage
 */
export function OAuthCallbackPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const [searchParams] = useSearchParams();
  const code = searchParams.get(LOGIN_CODE_PARAM);
  // 일회용 코드라 개발 모드에서 effect가 두 번 돌아도 한 번만 보낸다
  const hasExchanged = useRef(false);

  useEffect(() => {
    if (hasExchanged.current) return;
    hasExchanged.current = true;

    const failLogin = () => {
      showToast('로그인하지 못했어요. 다시 시도해 주세요', { hasCheck: false });
      void navigate('/login', { replace: true });
    };

    if (!code) {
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
      .catch(failLogin);
  }, [code, navigate, showToast]);

  return (
    <main className="flex h-full items-center justify-center bg-grey-50">
      <p role="status" className="text-body-s-medium text-grey-500">
        로그인하는 중이에요
      </p>
    </main>
  );
}
