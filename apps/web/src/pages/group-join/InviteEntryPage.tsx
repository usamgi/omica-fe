import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';

import { resolveStartPath } from '@/pages/splash/start-path';

import { FROM_INVITE_LINK_STATE, joinStepPath } from './invite-code';
import { pendingInvite } from './pending-invite';

/**
 * @description 카카오톡 공유나 QR의 초대 링크(`/invite/:code`)로 들어오면 받는 화면
 *
 * @remarks 로그인과 가입을 마친 사람은 바로 그룹 참여 확인으로 보냅니다. 아니면 코드를 맡겨 두고 로그인이나 약관으로 보내, 그 뒤에 그룹 참여 확인으로 이어지게 합니다.
 * @name InviteEntryPage
 */
export function InviteEntryPage() {
  const navigate = useNavigate();
  const code = useParams().code ?? '';

  useEffect(() => {
    let isCancelled = false;
    void resolveStartPath().then((path) => {
      if (isCancelled) return;
      if (path === '/home') {
        void navigate(joinStepPath('confirm', code), {
          replace: true,
          state: FROM_INVITE_LINK_STATE,
        });
        return;
      }
      pendingInvite.save(code);
      void navigate(path, { replace: true });
    });
    return () => {
      isCancelled = true;
    };
  }, [code, navigate]);

  return <main aria-busy className="h-full bg-grey-50" />;
}
