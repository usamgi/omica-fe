import {
  APP_PUSH_EVENT,
  APP_PUSH_USER_AGENT,
  type AppPushEvent,
  type PushTokenRequest,
} from '@mission/shared';

/** 로그아웃한 뒤 FCM이 토큰을 바꿔도 등록하지 않으려고, 이번 페이지에서 요청한 뒤로 로그아웃하기 전까지만 켭니다. */
let isRegistering = false;

/** 푸시 토큰을 넘겨 주는 앱 안인지. 브라우저와 이 기능이 없는 이전 앱에서는 `false`입니다. */
export function hasAppPush() {
  return navigator.userAgent.includes(APP_PUSH_USER_AGENT);
}

/**
 * @description 앱에 푸시 토큰을 달라고 합니다. 알림이 허용된 기기만 답합니다.
 *
 * @remarks 이때부터 `stopAppPush`를 부를 때까지 앱이 보낸 토큰이 `listenAppPushToken`에 닿습니다. 로그인한 뒤에만 부릅니다.
 * @param canAsk 아직 묻지 않은 기기에서 알림 권한을 물을지
 * @internal
 */
export function requestAppPushToken(canAsk: boolean) {
  if (!hasAppPush()) return;
  isRegistering = true;
  const request: PushTokenRequest = { type: 'push-token', canAsk };
  window.ReactNativeWebView?.postMessage(JSON.stringify(request));
}

/** 이번 페이지에서 아직 요청하지 않았을 때만 권한을 묻지 않고 요청합니다. 페이지를 새로 연 뒤 바뀐 토큰을 다시 등록하려는 것입니다. */
export function refreshAppPushToken() {
  if (!isRegistering) requestAppPushToken(false);
}

/** 로그아웃하면 부릅니다. 다음 로그인 전까지 앱이 보낸 토큰을 버립니다. */
export function stopAppPush() {
  isRegistering = false;
}

/** 앱이 보낸 토큰을 받습니다. 돌려준 함수로 그만 받습니다. */
export function listenAppPushToken(onToken: (event: AppPushEvent) => void) {
  const handleEvent = (event: Event) => {
    if (isRegistering) onToken((event as CustomEvent<AppPushEvent>).detail);
  };
  window.addEventListener(APP_PUSH_EVENT, handleEvent);
  return () => window.removeEventListener(APP_PUSH_EVENT, handleEvent);
}
