import type { StatusBarMessage, StatusBarStyle } from '@mission/shared';
import { useEffect } from 'react';

declare global {
  interface Window {
    /** 앱 WebView 안에서만 있습니다. 웹 브라우저에서는 `undefined`입니다. */
    ReactNativeWebView?: { postMessage: (message: string) => void };
  }
}

function postStatusBarStyle(style: StatusBarStyle) {
  const message: StatusBarMessage = { type: 'status-bar', style };
  window.ReactNativeWebView?.postMessage(JSON.stringify(message));
}

/**
 * @description 앱의 상태 표시줄 글자색을 이 화면에 맞춥니다.
 *
 * @remarks
 * 앱은 어두운 글자(`dark`)로 시작합니다. 어두운 화면에서 `light`로 부르면 화면을 떠날 때 `dark`로 되돌립니다. 웹 브라우저에서는 아무것도 하지 않습니다.
 * @public
 */
export function useStatusBarStyle(style: StatusBarStyle) {
  useEffect(() => {
    postStatusBarStyle(style);
    return () => postStatusBarStyle('dark');
  }, [style]);
}
