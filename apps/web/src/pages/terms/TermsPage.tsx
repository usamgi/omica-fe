import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { useAgreeTerms } from '@/services/members/use-agree-terms';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { TopBar } from '@/shared/ui/top-bar';
import { useToast } from '@/shared/ui/toast';

import { AgreementList } from './AgreementList';
import { isFromLogin } from './from-login';
import { hasAgreedRequired, toTermsAgreementRequest } from './terms';
import { useTermsAgreementStore } from './terms-store';

/**
 * @description 첫 로그인 직후, 가입을 마치기 전에 약관에 동의하는 화면
 *
 * @remarks 필수 약관 3개에 모두 동의해야 다음을 누를 수 있습니다. 다음을 누르면 동의를 서버에 저장하고, 저장되면 프로필 설정으로 갑니다.
 * @name TermsPage
 */
export function TermsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const showToast = useToast();
  const agreed = useTermsAgreementStore((state) => state.agreed);
  const agreeTerms = useAgreeTerms();
  const fromLogin = isFromLogin(location.state);

  // 로그인 직후 한 번만 알린다. 상태를 지워 약관 상세에서 돌아왔을 때 다시 뜨지 않게 한다
  useEffect(() => {
    if (!fromLogin) return;

    showToast('로그인이 완료되었어요');
    navigate('.', { replace: true, state: null });
  }, [fromLogin, showToast, navigate]);

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        <TopBar onBack={() => navigate('/login', { replace: true })} />
        <div className="flex flex-col gap-4">
          <h1 className="px-4 py-2 text-heading-h1 text-grey-900">서비스 이용 약관</h1>
          <AgreementList />
        </div>
      </div>
      <BottomCta
        label="다음"
        disabled={!hasAgreedRequired(agreed) || agreeTerms.isPending}
        onClick={() =>
          agreeTerms.mutate(toTermsAgreementRequest(agreed), {
            onSuccess: () => navigate('/profile-setup'),
          })
        }
      />
    </main>
  );
}
