import { APP_LOGIN_EVENT, type AppLoginEvent } from '@mission/shared';
import type { RefObject } from 'react';
import type { WebView } from 'react-native-webview';

import { readLoginRequest } from '@/lib/login-message';
import { isSameOrigin, webEventScript } from '@/lib/web-message';

import { loginWithSdk } from './social-login';

/** WebView가 `onMessage`로 준 메시지와, 메시지를 보낸 페이지의 주소 */
interface WebMessage {
  data: string;
  url: string;
}

/**
 * @description 웹이 요청한 소셜 로그인을 네이티브 SDK로 하고 결과를 웹에 돌려줍니다.
 *
 * @remarks
 * `webUrl`과 출처가 같은 페이지의 요청만 따릅니다. 로그인 요청이 아닌 메시지는 무시하므로 모든 메시지를 넘겨도 됩니다.
 * @returns 웹 메시지를 받는 함수
 * @internal
 */
export function useLoginBridge(webViewRef: RefObject<WebView<object> | null>, webUrl: string) {
  return async ({ data, url }: WebMessage) => {
    const request = readLoginRequest(data);
    if (!request || !isSameOrigin(url, webUrl)) return;

    const result = await loginWithSdk(request.provider);
    if (result) {
      const event: AppLoginEvent = { session: request.session, ...result };
      webViewRef.current?.injectJavaScript(webEventScript(APP_LOGIN_EVENT, event, webUrl));
    }
  };
}
