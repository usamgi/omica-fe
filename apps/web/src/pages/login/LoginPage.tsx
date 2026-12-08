import { OmicaLogoIcon } from '@/shared/icons';

import { isIosApp } from './is-ios-app';
import { OnboardingCarousel } from './onboarding/OnboardingCarousel';
import { SocialLoginButtons } from './SocialLoginButtons';

/**
 * @description 스플래시 다음에 오는 로그인 화면. 위에 로고, 가운데에 소개 슬라이드, 아래에 로그인 버튼을 둡니다.
 *
 * @name LoginPage
 */
export function LoginPage() {
  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(env(safe-area-inset-bottom)+0.5rem)]">
      <h1 className="mt-2.5 flex shrink-0 justify-center">
        <OmicaLogoIcon className="h-8 w-28.75" title="Omica" wordmarkClassName="fill-grey-900" />
      </h1>
      <div className="flex min-h-0 flex-1 flex-col justify-center">
        <OnboardingCarousel />
      </div>
      <SocialLoginButtons showApple={isIosApp(navigator.userAgent)} />
    </main>
  );
}
