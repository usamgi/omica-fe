import { APP_PUSH_EVENT, type AppPushEvent } from '@mission/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  listenAppPushToken,
  refreshAppPushToken,
  requestAppPushToken,
  stopAppPush,
} from './app-push';

const TOKEN_EVENT: AppPushEvent = { type: 'token', fcmToken: 'fcm-1', deviceType: 'IOS' };

function openInApp(userAgent = 'OmicaApp/ios OmicaNativePush') {
  vi.stubGlobal('navigator', { ...navigator, userAgent });
  const postMessage = vi.fn();
  window.ReactNativeWebView = { postMessage };
  return postMessage;
}

function sendFromApp(detail: AppPushEvent) {
  window.dispatchEvent(new CustomEvent(APP_PUSH_EVENT, { detail }));
}

afterEach(() => {
  stopAppPush();
  vi.unstubAllGlobals();
  delete window.ReactNativeWebView;
});

describe('requestAppPushToken', () => {
  it('앱에 권한을 물을지와 함께 토큰을 요청한다', () => {
    const postMessage = openInApp();

    requestAppPushToken(true);

    expect(JSON.parse(postMessage.mock.calls[0][0] as string)).toEqual({
      type: 'push-token',
      canAsk: true,
    });
  });

  it('푸시를 넘겨 주지 않는 이전 앱에서는 요청하지 않는다', () => {
    const postMessage = openInApp('OmicaApp/ios');

    requestAppPushToken(true);

    expect(postMessage).not.toHaveBeenCalled();
  });
});

describe('listenAppPushToken', () => {
  it('요청한 뒤 앱이 보낸 토큰을 받는다', () => {
    openInApp();
    const onToken = vi.fn();
    const stopListening = listenAppPushToken(onToken);

    requestAppPushToken(false);
    sendFromApp(TOKEN_EVENT);
    stopListening();

    expect(onToken).toHaveBeenCalledWith(TOKEN_EVENT);
  });

  it('이번 페이지에서 요청하기 전에 온 토큰은 버린다', () => {
    openInApp();
    const onToken = vi.fn();
    const stopListening = listenAppPushToken(onToken);

    sendFromApp(TOKEN_EVENT);
    stopListening();

    expect(onToken).not.toHaveBeenCalled();
  });

  it('로그아웃한 뒤 온 토큰은 버린다', () => {
    openInApp();
    const onToken = vi.fn();
    const stopListening = listenAppPushToken(onToken);

    requestAppPushToken(false);
    stopAppPush();
    sendFromApp(TOKEN_EVENT);
    stopListening();

    expect(onToken).not.toHaveBeenCalled();
  });
});

describe('refreshAppPushToken', () => {
  it('아직 요청하지 않았으면 권한을 묻지 않고 요청한다', () => {
    const postMessage = openInApp();

    refreshAppPushToken();

    expect(JSON.parse(postMessage.mock.calls[0][0] as string)).toEqual({
      type: 'push-token',
      canAsk: false,
    });
  });

  it('로그인하며 이미 요청했으면 다시 요청하지 않는다', () => {
    const postMessage = openInApp();
    requestAppPushToken(true);

    refreshAppPushToken();

    expect(postMessage).toHaveBeenCalledTimes(1);
  });
});
