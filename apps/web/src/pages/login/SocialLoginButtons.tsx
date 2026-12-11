import type { SocialProvider } from '@/shared/api/auth-api';
import { AppleIcon, GoogleIcon, KakaoIcon } from '@/shared/icons';
import { Button } from '@/shared/ui/button';

interface SocialLoginButtonsProps {
  /** Apple 로그인은 iOS 앱에서만 보여 준다 */
  showApple: boolean;
  /** 카카오, Google 버튼을 누르면 불립니다. */
  onLogin: (provider: SocialProvider) => void;
  /** Apple 버튼을 누르면 불립니다. 백엔드에 Apple 로그인이 없어 따로 받습니다. */
  onAppleLogin: () => void;
}

/**
 * @description 카카오, Google, Apple 로그인 버튼
 *
 * @remarks 카카오, Google은 `onLogin`에 어느 쪽인지 넘깁니다.
 * @name SocialLoginButtons
 */
export function SocialLoginButtons({ showApple, onLogin, onAppleLogin }: SocialLoginButtonsProps) {
  return (
    <div className="flex flex-col gap-4 px-4">
      <Button variant="kakao" onClick={() => onLogin('kakao')}>
        <KakaoIcon />
        카카오로 계속하기
      </Button>
      <Button variant="outline" onClick={() => onLogin('google')}>
        <GoogleIcon />
        Google로 계속하기
      </Button>
      {showApple ? (
        <Button variant="apple" onClick={onAppleLogin}>
          <AppleIcon />
          Apple로 계속하기
        </Button>
      ) : null}
    </div>
  );
}
