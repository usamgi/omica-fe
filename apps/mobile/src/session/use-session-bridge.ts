import { APP_SESSION_EVENT, type AppSessionEvent } from '@mission/shared';
import type { RefObject } from 'react';
import type { WebView } from 'react-native-webview';

import { createSessionKeeper } from '@/lib/session-keeper';
import { readSessionRequest } from '@/lib/session-message';
import { isSameOrigin, webEventScript } from '@/lib/web-message';
import { readPushToken } from '@/push/push-token';

import { refreshTokenStore } from './refresh-token-store';

/** 백엔드 주소. 웹이 알려 주는 주소를 쓰면 웹의 스크립트가 리프레시 토큰을 다른 곳으로 보내게 할 수 있습니다. */
function readApiBaseUrl() {
  const url = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!url) {
    throw new Error(
      'EXPO_PUBLIC_API_BASE_URL이 없다. apps/mobile/.env.example을 보고 .env.local에 넣는다',
    );
  }
  return url;
}

const sessionKeeper = createSessionKeeper({
  store: refreshTokenStore,
  apiBaseUrl: readApiBaseUrl(),
  // 로그아웃하면서 권한을 묻지 않도록 이미 허용된 기기의 토큰만 읽는다
  readPushToken: () => readPushToken(false),
});

/** WebView가 `onMessage`로 준 메시지와, 메시지를 보낸 페이지의 주소 */
interface WebMessage {
  data: string;
  url: string;
}

/**
 * @description 웹이 맡긴 리프레시 토큰을 보안 저장소에 두고, 웹이 요청하면 새 액세스 토큰을 돌려줍니다.
 *
 * @remarks
 * `webUrl`과 출처가 같은 페이지의 요청만 따릅니다. 토큰 요청이 아닌 메시지는 무시하므로 모든 메시지를 넘겨도 됩니다.
 * @returns 웹 메시지를 받는 함수
 * @internal
 */
export function useSessionBridge(webViewRef: RefObject<WebView<object> | null>, webUrl: string) {
  return async ({ data, url }: WebMessage) => {
    const request = readSessionRequest(data);
    if (!request || !isSameOrigin(url, webUrl)) return;

    if (request.type === 'session-end') {
      await sessionKeeper.end();
      return;
    }
    const result =
      request.type === 'session-save'
        ? await sessionKeeper.save(request.refreshToken)
        : await sessionKeeper.renew();
    const event: AppSessionEvent = { session: request.session, ...result };
    webViewRef.current?.injectJavaScript(webEventScript(APP_SESSION_EVENT, event, webUrl));
  };
}
