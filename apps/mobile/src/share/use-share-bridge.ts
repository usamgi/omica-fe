import { APP_SHARE_EVENT } from '@mission/shared';
import { type RefObject, useRef } from 'react';
import type { WebView } from 'react-native-webview';

import { readShareImage } from '@/lib/share-message';
import { isSameOrigin, webEventScript } from '@/lib/web-message';

import { shareImage } from './share-image';

/** WebView가 `onMessage`로 준 메시지와, 메시지를 보낸 페이지의 주소 */
interface WebMessage {
  data: string;
  url: string;
}

/**
 * @description 웹이 넘긴 이미지로 기기 공유창을 열고 결과를 웹에 돌려줍니다.
 *
 * @remarks
 * `webUrl`과 출처가 같은 페이지의 요청만 따릅니다. 공유 요청이 아닌 메시지는 무시하므로 모든 메시지를 넘겨도 됩니다.
 * @returns 웹 메시지를 받는 함수
 * @internal
 */
export function useShareBridge(webViewRef: RefObject<WebView<object> | null>, webUrl: string) {
  const isSharingRef = useRef(false);

  return async ({ data, url }: WebMessage) => {
    const base64 = readShareImage(data);
    if (!base64 || !isSameOrigin(url, webUrl) || isSharingRef.current) return;

    isSharingRef.current = true;
    const event = await shareImage(base64);
    isSharingRef.current = false;
    webViewRef.current?.injectJavaScript(webEventScript(APP_SHARE_EVENT, event, webUrl));
  };
}
