import { AppleIcon, GoogleIcon, KakaoIcon } from '@/shared/icons';

interface SocialLoginButtonsProps {
  /** Apple 로그인은 iOS 앱에서만 보여 준다 */
  showApple: boolean;
  /** 어느 버튼을 눌러도 불립니다. 실제 로그인이 붙기 전까지 다음 화면으로만 넘어갑니다. */
  onLogin: () => void;
}

const BUTTON_CLASS =
  'flex h-14 w-full items-center justify-center gap-2 rounded-full px-6 text-body-m-semibold';

/**
 * @description 카카오, Google, Apple 로그인 버튼
 *
 * @remarks 실제 로그인은 백엔드 명세를 받은 뒤 붙인다. 지금은 누르면 `onLogin`만 부른다.
 * @name SocialLoginButtons
 */
export function SocialLoginButtons({ showApple, onLogin }: SocialLoginButtonsProps) {
  return (
    <div className="flex flex-col gap-4 px-4">
      <button
        type="button"
        onClick={onLogin}
        className={`${BUTTON_CLASS} bg-[#fee500] text-grey-900`}
      >
        <KakaoIcon />
        카카오로 계속하기
      </button>
      <button
        type="button"
        onClick={onLogin}
        className={`${BUTTON_CLASS} border border-grey-100 bg-white text-grey-900`}
      >
        <GoogleIcon />
        Google로 계속하기
      </button>
      {showApple ? (
        <button
          type="button"
          onClick={onLogin}
          className={`${BUTTON_CLASS} bg-[#1f2124] text-white`}
        >
          <AppleIcon />
          Apple로 계속하기
        </button>
      ) : null}
    </div>
  );
}
