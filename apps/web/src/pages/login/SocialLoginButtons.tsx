import { AppleIcon } from './icons/AppleIcon';
import { GoogleIcon } from './icons/GoogleIcon';
import { KakaoIcon } from './icons/KakaoIcon';

interface SocialLoginButtonsProps {
  /** Apple 로그인은 iOS 앱에서만 보여 준다 */
  showApple: boolean;
}

const BUTTON_CLASS =
  'flex h-14 w-full items-center justify-center gap-2 rounded-full px-6 text-body-m-semibold';

/**
 * @description 카카오, Google, Apple 로그인 버튼
 *
 * @remarks 실제 로그인은 백엔드 명세를 받은 뒤 붙인다. 지금은 버튼 모양만 있다.
 * @name SocialLoginButtons
 */
export function SocialLoginButtons({ showApple }: SocialLoginButtonsProps) {
  return (
    <div className="flex flex-col gap-4 px-4">
      <button type="button" className={`${BUTTON_CLASS} bg-[#fee500] text-grey-900`}>
        <KakaoIcon />
        카카오로 계속하기
      </button>
      <button
        type="button"
        className={`${BUTTON_CLASS} border border-grey-100 bg-white text-grey-900`}
      >
        <GoogleIcon />
        Google로 계속하기
      </button>
      {showApple ? (
        <button type="button" className={`${BUTTON_CLASS} bg-[#1f2124] text-white`}>
          <AppleIcon />
          Apple로 계속하기
        </button>
      ) : null}
    </div>
  );
}
