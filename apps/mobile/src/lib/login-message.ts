import type { AppLoginProvider, AppLoginRequest } from '@mission/shared';

const PROVIDERS: AppLoginProvider[] = ['kakao', 'google', 'apple'];

/**
 * @description 웹이 보낸 메시지에서 로그인 요청을 꺼냅니다.
 *
 * @remarks
 * WebView에 뜬 어느 페이지든 보낼 수 있어서, 모양이 맞지 않으면 `null`을 돌려 무시하게 합니다.
 * @internal
 */
export function readLoginRequest(data: string): AppLoginRequest | null {
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== 'object' || message === null) return null;

    const { type, session, provider } = message as Record<string, unknown>;
    if (type !== 'social-login' || typeof session !== 'string') return null;
    const known = PROVIDERS.find((item) => item === provider);
    return known ? { type, session, provider: known } : null;
  } catch {
    return null;
  }
}

/**
 * @description 카카오 로그인 오류가 사용자가 취소한 것인지 봅니다.
 *
 * @remarks
 * 라이브러리가 취소와 실패에 같은 오류 코드를 줘서 메시지로 구분합니다. 창을 닫으면 iOS는 `ClientFailed(Cancelled)`, Android는 `user cancelled.`이고, 동의 화면에서 취소하면 iOS는 `AuthFailed(AccessDenied)`, Android는 `User denied access`입니다.
 * @internal
 */
export function isKakaoCancel(message: string) {
  return /cancelled|accessdenied|denied access/i.test(message);
}
