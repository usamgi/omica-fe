import { afterEach, describe, expect, it } from 'vitest';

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
