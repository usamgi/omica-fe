import { APP_SESSION_USER_AGENT } from '@mission/shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { tokenStorage } from './token-storage';

describe('tokenStorage', () => {
  afterEach(() => {
    tokenStorage.clear();
  });

  it('두 토큰을 모두 localStorage에 두어 새로고침해도 남는다', () => {
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });

    expect(tokenStorage.getAccessToken()).toBe('access-1');
    expect(tokenStorage.getRefreshToken()).toBe('refresh-1');
    expect(Object.values({ ...localStorage }).sort()).toEqual(['access-1', 'refresh-1']);
    expect(sessionStorage.length).toBe(0);
  });

  it('비우면 두 토큰이 모두 사라진다', () => {
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });

    tokenStorage.clear();

    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });
});

describe('tokenStorage (보안 저장소가 있는 앱)', () => {
  const postMessage = vi.fn<(message: string) => void>();

  beforeEach(() => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      `OmicaApp/ios ${APP_SESSION_USER_AGENT}`,
    );
    window.ReactNativeWebView = { postMessage };
  });

  afterEach(() => {
    tokenStorage.clear();
    delete window.ReactNativeWebView;
    postMessage.mockReset();
    vi.restoreAllMocks();
  });

  it('refresh 토큰은 앱에 맡기고 access 토큰만 메모리에 두어 웹 저장소에는 남기지 않는다', () => {
    localStorage.setItem('omica.refreshToken', 'old-refresh');

    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });

    expect(tokenStorage.getAccessToken()).toBe('access-1');
    expect(tokenStorage.getRefreshToken()).toBeNull();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(JSON.parse(postMessage.mock.calls[0]![0])).toMatchObject({
      type: 'session-save',
      refreshToken: 'refresh-1',
    });
  });

  it('이전 앱이 localStorage에 남긴 access 토큰은 쓰지 않는다', () => {
    localStorage.setItem('omica.accessToken', 'old-access');

    expect(tokenStorage.getAccessToken()).toBeNull();
  });
});
