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
    <main className="flex h-full flex-col gap-9 bg-grey-50 pt-[calc(env(safe-area-inset-top)+0.625rem)] pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
      <h1 className="flex shrink-0 justify-center">
        <OmicaLogoIcon className="h-8 w-28.75" title="Omica" wordmarkClassName="fill-grey-900" />
      </h1>
      <div className="min-h-0 flex-1">
        <OnboardingCarousel />
      </div>
      <SocialLoginButtons showApple={isIosApp(navigator.userAgent)} />
    </main>
  );
}
