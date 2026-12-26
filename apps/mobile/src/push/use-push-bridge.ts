import { APP_PUSH_EVENT, type AppPushEvent } from '@mission/shared';
import { useEffect, type RefObject } from 'react';
import type { WebView } from 'react-native-webview';

import { readPushRequest } from '@/lib/push-message';
import { isSameOrigin, webEventScript } from '@/lib/web-message';

import { PUSH_DEVICE_TYPE, readPushToken, watchPushToken } from './push-token';

/** WebView가 `onMessage`로 준 메시지와, 메시지를 보낸 페이지의 주소 */
interface WebMessage {
  data: string;
  url: string;
}

function pushTokenScript(fcmToken: string, webUrl: string) {
  const event: AppPushEvent = { type: 'token', fcmToken, deviceType: PUSH_DEVICE_TYPE };
  return webEventScript(APP_PUSH_EVENT, event, webUrl);
}

/**
 * @description 웹이 요청하면 FCM 토큰을 돌려주고, 앱이 켜져 있는 동안 토큰이 바뀌면 웹에 알립니다.
 *
 * @remarks
 * 서버에 등록하는 일은 로그인 토큰을 가진 웹이 합니다. 로그아웃할 때 지우는 일은 앱의 로그아웃 요청(`createSessionKeeper`)이 맡습니다.
 * `webUrl`과 출처가 같은 페이지의 요청만 따릅니다. 푸시 요청이 아닌 메시지는 무시하므로 모든 메시지를 넘겨도 됩니다.
 * @returns 웹 메시지를 받는 함수
 * @internal
 */
export function usePushBridge(webViewRef: RefObject<WebView<object> | null>, webUrl: string) {
  useEffect(
    () =>
      watchPushToken((fcmToken) =>
        webViewRef.current?.injectJavaScript(pushTokenScript(fcmToken, webUrl)),
      ),
    [webViewRef, webUrl],
  );

  return async ({ data, url }: WebMessage) => {
    const request = readPushRequest(data);
    if (!request || !isSameOrigin(url, webUrl)) return;

    const fcmToken = await readPushToken(request.canAsk).catch(() => null);
    if (!fcmToken) return;
    webViewRef.current?.injectJavaScript(pushTokenScript(fcmToken, webUrl));
  };
}
