import { AppleIcon, GoogleIcon, KakaoIcon } from '@/shared/icons';
import { Button } from '@/shared/ui/button';

interface SocialLoginButtonsProps {
  /** Apple 로그인은 iOS 앱에서만 보여 준다 */
  showApple: boolean;
  /** 어느 버튼을 눌러도 불립니다. 실제 로그인이 붙기 전까지 다음 화면으로만 넘어갑니다. */
  onLogin: () => void;
}

/**
 * @description 카카오, Google, Apple 로그인 버튼
 *
 * @remarks 실제 로그인은 백엔드 명세를 받은 뒤 붙인다. 지금은 누르면 `onLogin`만 부른다.
 * @name SocialLoginButtons
 */
export function SocialLoginButtons({ showApple, onLogin }: SocialLoginButtonsProps) {
  return (
    <div className="flex flex-col gap-4 px-4">
      <Button variant="kakao" onClick={onLogin}>
        <KakaoIcon />
        카카오로 계속하기
      </Button>
      <Button variant="outline" onClick={onLogin}>
        <GoogleIcon />
        Google로 계속하기
      </Button>
      {showApple ? (
        <Button variant="apple" onClick={onLogin}>
          <AppleIcon />
          Apple로 계속하기
        </Button>
      ) : null}
    </div>
  );
}
