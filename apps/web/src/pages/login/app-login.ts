import {
  APP_APPLE_LOGIN_USER_AGENT,
  APP_LOGIN_EVENT,
  APP_LOGIN_USER_AGENT,
  type AppLoginEvent,
  type AppLoginRequest,
} from '@mission/shared';

/** 네이티브 SDK로 로그인할 수 있는 앱 안인지. 브라우저와 이 기능이 없는 이전 앱에서는 `false`입니다. */
export function hasAppLogin(userAgent: string) {
  return userAgent.includes(APP_LOGIN_USER_AGENT);
}

/** Apple로 로그인할 수 있는 앱인지. 이전 iOS 앱은 요청해도 답하지 않으므로 버튼을 숨깁니다. */
export function hasAppleLogin(userAgent: string) {
  return userAgent.includes(APP_APPLE_LOGIN_USER_AGENT);
}

/** 앱에 로그인을 요청합니다. 앱 밖에서는 아무것도 하지 않습니다. */
export function postLoginRequest(request: AppLoginRequest) {
  window.ReactNativeWebView?.postMessage(JSON.stringify(request));
}

/**
 * @description 앱이 보내는 로그인 결과를 받습니다.
 *
 * @returns 그만 받을 때 부르는 함수
 * @internal
 */
export function subscribeAppLogin(onEvent: (event: AppLoginEvent) => void) {
  const handleEvent = (event: Event) => onEvent((event as CustomEvent<AppLoginEvent>).detail);
  window.addEventListener(APP_LOGIN_EVENT, handleEvent);

  return () => window.removeEventListener(APP_LOGIN_EVENT, handleEvent);
}
