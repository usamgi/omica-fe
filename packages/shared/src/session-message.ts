/** 리프레시 토큰을 기기의 보안 저장소에 두는 앱이 user agent에 붙이는 이름. 이 이름이 없는 이전 앱과 브라우저에서는 웹이 토큰을 직접 보관합니다. */
export const APP_SESSION_USER_AGENT = 'OmicaSecureSession';

/** 앱이 보낸 `AppSessionEvent`를 웹이 `window`에서 받는 이벤트 이름 */
export const APP_SESSION_EVENT = 'omica-app-session';

/**
 * @description 웹이 WebView의 `postMessage`로 앱에 보내는 로그인 토큰 요청
 *
 * @remarks
 * `session-save`는 리프레시 토큰을 앱에 맡기고, `session-renew`는 새 액세스 토큰을 받고, `session-end`는 맡긴 토큰을 지우고 서버의 로그인을 끊습니다.
 * `session`은 요청할 때마다 바뀌는 값입니다. 늦게 온 답을 이 값으로 구분합니다. `session-end`에는 답이 없습니다.
 * @public
 */
export type AppSessionRequest =
  | { type: 'session-save'; session: string; refreshToken: string }
  | { type: 'session-renew'; session: string }
  | { type: 'session-end' };

/**
 * @description 로그인 토큰 요청의 결과
 *
 * @remarks
 * 리프레시 토큰은 넣지 않습니다. 웹에 돌려주면 웹의 스크립트가 읽을 수 있어 보안 저장소에 둔 뜻이 없어집니다.
 * `expired`는 다시 로그인해야 할 때, `unavailable`은 네트워크·서버·저장소 오류로 지금은 알 수 없을 때입니다.
 * @public
 */
export type AppSessionResult =
  | { type: 'saved' }
  | { type: 'failed' }
  | { type: 'renewed'; accessToken: string }
  | { type: 'expired' }
  | { type: 'unavailable' };

/** 앱이 웹에 보내는 결과. 요청의 `session`을 그대로 돌려줍니다. */
export type AppSessionEvent = { session: string } & AppSessionResult;
