import { APP_PUSH_EVENT, type AppPushEvent, type PushData } from '@mission/shared';
import { useEffect, useRef, type RefObject } from 'react';
import type { WebView } from 'react-native-webview';

import { readPushRequest } from '@/lib/push-message';
import { isSameOrigin, webEventScript } from '@/lib/web-message';

import { preparePushChannel, showForegroundPush, watchPushOpen } from './push-notifications';
import { PUSH_DEVICE_TYPE, readPushToken, watchPushToken } from './push-token';

/** WebView가 `onMessage`로 준 메시지와, 메시지를 보낸 페이지의 주소 */
interface WebMessage {
  data: string;
  url: string;
}

/**
 * @description 웹과 푸시를 주고받습니다. 웹이 요청하면 FCM 토큰을 돌려주고, 사용자가 누른 알림의 `data`를 웹에 넘깁니다.
 *
 * @remarks
 * 서버에 등록하는 일은 로그인 토큰을 가진 웹이 합니다. 로그아웃할 때 지우는 일은 앱의 로그아웃 요청(`createSessionKeeper`)이 맡습니다.
 * 누른 알림은 웹이 `push-open-ready`를 보낸 뒤에 넘깁니다. 그 전에 누른 알림(알림을 눌러 앱이 켜진 경우)은 마지막 하나를 쥐고 있다가 넘깁니다.
 * 다른 사이트로 나가거나 WebView를 새로 띄우면 `resetPushOpen`을 불러 웹이 다시 알릴 때까지 기다리게 합니다.
 * `webUrl`과 출처가 같은 페이지의 요청만 따릅니다. 푸시 요청이 아닌 메시지는 무시하므로 모든 메시지를 넘겨도 됩니다.
 * @internal
 */
export function usePushBridge(webViewRef: RefObject<WebView<object> | null>, webUrl: string) {
  const isWebReadyRef = useRef(false);
  const pendingOpenRef = useRef<PushData | null>(null);

  const send = (event: AppPushEvent) =>
    webViewRef.current?.injectJavaScript(webEventScript(APP_PUSH_EVENT, event, webUrl));

  useEffect(() => {
    const sendEvent = (event: AppPushEvent) =>
      webViewRef.current?.injectJavaScript(webEventScript(APP_PUSH_EVENT, event, webUrl));

    void preparePushChannel();
    const stopShowing = showForegroundPush();
    const stopToken = watchPushToken((fcmToken) =>
      sendEvent({ type: 'token', fcmToken, deviceType: PUSH_DEVICE_TYPE }),
    );
    const stopOpen = watchPushOpen((data) => {
      if (isWebReadyRef.current) sendEvent({ type: 'open', data });
      else pendingOpenRef.current = data;
    });
    return () => {
      stopShowing();
      stopToken();
      stopOpen();
    };
  }, [webViewRef, webUrl]);

  const applyPushMessage = async ({ data, url }: WebMessage) => {
    const request = readPushRequest(data);
    if (!request || !isSameOrigin(url, webUrl)) return;

    if (request.type === 'push-open-ready') {
      isWebReadyRef.current = true;
      const pending = pendingOpenRef.current;
      pendingOpenRef.current = null;
      if (pending) send({ type: 'open', data: pending });
      return;
    }

    const fcmToken = await readPushToken(request.canAsk).catch(() => null);
    if (fcmToken) send({ type: 'token', fcmToken, deviceType: PUSH_DEVICE_TYPE });
  };

  const resetPushOpen = () => {
    isWebReadyRef.current = false;
  };

  return { applyPushMessage, resetPushOpen };
}
