import { useNavigate } from 'react-router';

import { CloverIcon } from '@/shared/icons';
import { useAppBack } from '@/shared/app-back/use-app-back';
import { BottomCta } from '@/shared/ui/bottom-cta';

/**
 * @description 탈퇴 완료 화면 (PRF-04b)
 *
 * @remarks 계정이 지워졌으므로 뒤로 가기가 없습니다. "시작 화면으로"를 누르면 로그인 화면으로 갑니다. 앱의 뒤로 가기도 같습니다.
 * @internal
 * @name WithdrawDonePage
 */
export function WithdrawDonePage() {
  const navigate = useNavigate();
  const goLogin = () => void navigate('/login', { replace: true });
  useAppBack(goLogin);

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 overflow-y-auto px-4">
        <CloverIcon className="size-16 shrink-0 text-salmon-600" />
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-heading-h1 text-grey-900">탈퇴 완료</h1>
          <p className="text-body-s-medium text-grey-500">그동안 오미카와 함께해 줘서 고마워요</p>
        </div>
      </div>
      <BottomCta label="시작 화면으로" onClick={goLogin} />
    </main>
  );
}
