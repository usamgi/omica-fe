import { APP_BACK_EVENT } from '@mission/shared';
import { type RefObject, useCallback, useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';
import type { WebView } from 'react-native-webview';

import { readBackMessage } from '@/lib/back-message';
import { isSameOrigin, webEventScript } from '@/lib/web-message';

/** WebView가 `onMessage`로 준 메시지와, 메시지를 보낸 페이지의 주소 */
interface WebMessage {
  data: string;
  url: string;
}

/**
 * @description Android 뒤로 가기와 iOS 밀어서 돌아가기를 웹에 넘기고, Android에서는 웹이 요청하면 앱을 끝냅니다.
 *
 * @remarks
 * 웹이 준비됐다고 알리기 전이거나 다른 사이트가 떠 있으면 웹이 받지 못하므로, WebView의 이전 페이지로 가고 없으면 Android는 앱을 끝냅니다. `webUrl`과 출처가 같은 페이지의 요청만 따릅니다. iOS 앱은 스스로 끝나지 않는 것이 관례라 앱 종료 요청을 무시합니다.
 * @returns 밀어서 돌아가기에서 부를 `goBack`, 웹 메시지를 받는 `applyBackMessage`, WebView의 이동을 받는 `trackNavigation`, WebView를 새로 띄울 때 불러야 하는 `resetBack`
 * @internal
 */
export function useBackBridge(webViewRef: RefObject<WebView<object> | null>, webUrl: string) {
  const isWebReadyRef = useRef(false);
  const pageRef = useRef({ url: '', canGoBack: false });

  /** 웹이나 WebView가 뒤로 가기를 맡았으면 `true`입니다. `false`면 Android가 앱을 끝냅니다. */
  const goBack = useCallback(() => {
    const { url, canGoBack } = pageRef.current;
    if (isWebReadyRef.current && isSameOrigin(url, webUrl)) {
      webViewRef.current?.injectJavaScript(webEventScript(APP_BACK_EVENT, {}, webUrl));
      return true;
    }
    if (!canGoBack) return false;
    webViewRef.current?.goBack();
    return true;
  }, [webViewRef, webUrl]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => subscription.remove();
  }, [goBack]);

  return {
    goBack,
    applyBackMessage({ data, url }: WebMessage) {
      const message = readBackMessage(data);
      if (!message || !isSameOrigin(url, webUrl)) return;

      if (message.type === 'back-ready') isWebReadyRef.current = true;
      else if (Platform.OS === 'android') BackHandler.exitApp();
    },
    trackNavigation({ url, canGoBack }: { url: string; canGoBack: boolean }) {
      pageRef.current = { url, canGoBack };
    },
    /** `onLoadStart`에서는 부르지 않습니다. Android는 웹 안에서 화면만 옮겨도 `onLoadStart`를 불러 준비 상태가 풀립니다. */
    resetBack() {
      isWebReadyRef.current = false;
    },
  };
}
