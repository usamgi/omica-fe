import {
  APP_SHARE_EVENT,
  APP_SHARE_USER_AGENT,
  type AppShareEvent,
  type ShareImageRequest,
} from '@mission/shared';

/** 이미지를 넘기면 기기 공유창을 열어 주는 앱 안인지. 브라우저와 이 기능이 없는 이전 앱에서는 `false`입니다. */
export function hasAppShare(userAgent: string) {
  return userAgent.includes(APP_SHARE_USER_AGENT);
}

/**
 * @description PNG를 앱에 넘겨 기기 공유창을 엽니다. 공유창이 닫히면 끝납니다.
 *
 * @param base64 앞에 `data:`가 붙지 않은 PNG
 * @throws 앱이 공유창을 열지 못하면 던집니다. 사용자가 공유하지 않고 닫은 것은 던지지 않습니다.
 * @internal
 */
export function shareImageInApp(base64: string) {
  const request: ShareImageRequest = { type: 'share-image', base64 };

  return new Promise<void>((resolve, reject) => {
    const handleEvent = (event: Event) => {
      if ((event as CustomEvent<AppShareEvent>).detail.type === 'closed') resolve();
      else reject(new Error('앱이 공유창을 열지 못했어요'));
    };
    window.addEventListener(APP_SHARE_EVENT, handleEvent, { once: true });
    window.ReactNativeWebView?.postMessage(JSON.stringify(request));
  });
}
