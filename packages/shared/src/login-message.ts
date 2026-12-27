/** 네이티브 SDK로 소셜 로그인할 수 있는 앱이 user agent에 붙이는 이름. 이 이름이 없는 이전 앱에서는 백엔드 OAuth 로그인을 씁니다. */
export const APP_LOGIN_USER_AGENT = 'OmicaNativeLogin';

/** Apple 로그인을 할 수 있는 iOS 앱이 user agent에 붙이는 이름. 이 이름이 없는 앱은 Apple 로그인 요청에 답하지 않습니다. */
export const APP_APPLE_LOGIN_USER_AGENT = 'OmicaAppleLogin';

/** 앱이 보낸 `AppLoginEvent`를 웹이 `window`에서 받는 이벤트 이름 */
export const APP_LOGIN_EVENT = 'omica-app-login';

/** 앱이 SDK로 로그인할 수 있는 공급자 */
export type AppLoginProvider = 'kakao' | 'google' | 'apple';

/**
 * @description 웹이 WebView의 `postMessage`로 앱에 보내는 로그인 요청
 *
 * @remarks
 * 카카오톡에서 로그인을 마치지 않고 앱으로 돌아오면 답이 오지 않을 수 있습니다. 답을 기다리는 동안에도 웹은 다시 요청할 수 있어야 합니다.
 * `session`은 요청할 때마다 바뀌는 값입니다. 다시 요청하면 앞선 요청의 취소가 뒤늦게 오므로 이 값으로 구분합니다.
 * @public
 */
export interface AppLoginRequest {
  type: 'social-login';
  session: string;
  provider: AppLoginProvider;
}

/**
 * @description 네이티브 SDK로 로그인한 결과
 *
 * @remarks
 * 토큰은 공급자가 준 것이라 우리 서버의 로그인 토큰이 아닙니다. 웹이 백엔드에 보내 바꿔야 합니다.
 * @public
 */
export type AppLoginResult =
  | { type: 'success'; provider: 'kakao'; accessToken: string }
  | { type: 'success'; provider: 'google'; idToken: string }
  | { type: 'success'; provider: 'apple'; identityToken: string; authorizationCode: string }
  | { type: 'cancelled'; provider: AppLoginProvider }
  | { type: 'failed'; provider: AppLoginProvider };

/** 앱이 웹에 보내는 로그인 결과. 요청의 `session`을 그대로 돌려줍니다. */
export type AppLoginEvent = { session: string } & AppLoginResult;
