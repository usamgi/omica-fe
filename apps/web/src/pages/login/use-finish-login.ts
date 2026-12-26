import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { useGroupCreateStore } from '@/pages/group-create/group-create-store';
import { FROM_INVITE_LINK_STATE } from '@/pages/group-join/invite-code';
import { pendingInvite } from '@/pages/group-join/pending-invite';
import { TERMS_FROM_LOGIN_STATE } from '@/pages/terms/from-login';
import { useTermsAgreementStore } from '@/pages/terms/terms-store';
import type { LoginResult } from '@/shared/api/auth-api';
import { tokenStorage } from '@/shared/auth/token-storage';
import { requestAppPushToken } from '@/shared/push/app-push';
import { useTodayShotStore } from '@/shared/stores/today-shot';

function resetStores() {
  useTodayShotStore.setState(useTodayShotStore.getInitialState());
  useTermsAgreementStore.setState(useTermsAgreementStore.getInitialState());
  useGroupCreateStore.setState(useGroupCreateStore.getInitialState());
}

/**
 * @description 로그인하고 받은 토큰을 저장하고 다음 화면으로 보내는 함수를 돌려줍니다.
 *
 * @remarks
 * 새 회원은 약관 동의로, 기존 회원은 홈으로 갑니다. 초대 링크로 들어와 로그인했으면 홈 대신 그룹 참여 확인으로 갑니다.
 * 앱의 네이티브 로그인은 페이지를 새로 열지 않으므로, 지난 계정의 캐시와 사진, 약관 동의가 남지 않게 먼저 비웁니다.
 * @internal
 */
export function useFinishLogin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return ({ accessToken, refreshToken, isNewMember }: LoginResult) => {
    queryClient.clear();
    resetStores();
    tokenStorage.save({ accessToken, refreshToken });
    requestAppPushToken(true);

    if (isNewMember) {
      void navigate('/terms', { replace: true, state: TERMS_FROM_LOGIN_STATE });
      return;
    }
    const invitePath = pendingInvite.takeConfirmPath();
    if (invitePath) {
      void navigate(invitePath, { replace: true, state: FROM_INVITE_LINK_STATE });
    } else {
      void navigate('/home', { replace: true });
    }
  };
}
