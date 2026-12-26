import type { SocialProvider } from '@/shared/auth/social-provider';
import { AppleIcon, GoogleIcon, KakaoIcon } from '@/shared/icons';
import { Button } from '@/shared/ui/button';

interface SocialLoginButtonsProps {
  /** Apple 로그인은 할 수 있는 앱에서만 보여 준다 */
  showApple: boolean;
  /** 버튼을 누르면 어느 공급자인지 넘깁니다. */
  onLogin: (provider: SocialProvider) => void;
}

/**
 * @description 카카오, Google, Apple 로그인 버튼
 * @name SocialLoginButtons
 */
export function SocialLoginButtons({ showApple, onLogin }: SocialLoginButtonsProps) {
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
        <Button variant="apple" onClick={() => onLogin('apple')}>
          <AppleIcon />
          Apple로 계속하기
        </Button>
      ) : null}
    </div>
  );
}
