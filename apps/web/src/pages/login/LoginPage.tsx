import { useLocation, useNavigate } from 'react-router';

import { TERMS_FROM_LOGIN_STATE } from '@/pages/terms/from-login';
import { getSocialLoginUrl } from '@/shared/api/auth-api';
import {
  isProviderVisible,
  isServerSocialProvider,
  type SocialProvider,
} from '@/shared/auth/social-provider';
import { redirectTo } from '@/shared/lib/redirect-to';
import { OmicaLogoIcon } from '@/shared/icons';
import { Dialog } from '@/shared/ui/dialog';

import { hasAppLogin } from './app-login';
import type { LoginPageState } from './login-state';
import { OnboardingCarousel } from './onboarding/OnboardingCarousel';
import { SocialLoginButtons } from './SocialLoginButtons';
import { useAppLogin } from './use-app-login';

/**
 * @description 스플래시 다음에 오는 로그인 화면. 위에 로고, 가운데에 소개 슬라이드, 아래에 로그인 버튼을 둡니다.
 *
 * @remarks
 * 카카오, Google을 누르면 앱에서는 네이티브 SDK로 로그인하고, 브라우저와 이전 앱에서는 백엔드 소셜 로그인으로 넘어갔다가 `/oauth/callback`으로 돌아옵니다.
 * Apple은 아직 연동하지 않아 약관 동의로만 넘어갑니다. 설정에서 로그아웃하고 넘어오면 로그아웃 완료 팝업을, 이메일을 받지 못해 돌아오면 이메일 동의 안내 팝업을 띄웁니다.
 * @name LoginPage
 */
export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const pageState = location.state as LoginPageState | null;
  const loginInApp = useAppLogin();

  const login = (provider: SocialProvider) => {
    if (!isServerSocialProvider(provider)) {
      void navigate('/terms', { state: TERMS_FROM_LOGIN_STATE });
    } else if (hasAppLogin(navigator.userAgent)) {
      loginInApp(provider);
    } else {
      redirectTo(getSocialLoginUrl(provider));
    }
  };

  // 넘겨받은 값을 지워, 새로 고침해도 팝업이 다시 뜨지 않게 한다
  const closeDialog = () => navigate(location.pathname, { replace: true });

  return (
    <main className="flex h-full flex-col gap-9 bg-grey-50 pt-[calc(env(safe-area-inset-top)+0.625rem)] pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
      <h1 className="flex shrink-0 justify-center">
        <OmicaLogoIcon className="h-8 w-28.75" title="Omica" wordmarkClassName="fill-grey-900" />
      </h1>
      <div className="min-h-0 flex-1">
        <OnboardingCarousel />
      </div>
      <SocialLoginButtons
        showApple={isProviderVisible('apple', navigator.userAgent)}
        onLogin={login}
      />
      <Dialog
        isOpen={pageState?.isLoggedOut === true}
        onClose={closeDialog}
        title="로그아웃했어요"
        description={'사진과 기록은 그대로 있어요\n다시 로그인하면 이어서 찍을 수 있어요'}
        confirmLabel="확인"
        onConfirm={closeDialog}
      />
      <Dialog
        isOpen={pageState?.isEmailRequired === true}
        onClose={closeDialog}
        title="이메일 동의가 필요해요"
        description={'이메일을 받아야 로그인할 수 있어요\n다시 로그인할 때 이메일에 동의해 주세요'}
        confirmLabel="확인"
        onConfirm={closeDialog}
      />
    </main>
  );
}
