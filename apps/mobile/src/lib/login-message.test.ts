import { describe, expect, it } from 'vitest';

import { isKakaoCancel, readLoginRequest } from './login-message';

describe('readLoginRequest', () => {
  it.each(['kakao', 'google', 'apple'])('%s 로그인 요청을 session과 함께 돌려준다', (provider) => {
    const request = { type: 'social-login', session: 's1', provider };

    expect(readLoginRequest(JSON.stringify(request))).toEqual(request);
  });

  it('session이 없으면 무시한다', () => {
    expect(readLoginRequest('{"type":"social-login","provider":"kakao"}')).toBeNull();
  });

  it('모르는 공급자이거나 공급자가 없으면 무시한다', () => {
    expect(
      readLoginRequest('{"type":"social-login","session":"s1","provider":"naver"}'),
    ).toBeNull();
    expect(readLoginRequest('{"type":"social-login","session":"s1"}')).toBeNull();
  });

  it('로그인 요청이 아니거나 JSON 객체가 아니면 무시한다', () => {
    expect(
      readLoginRequest('{"type":"camera-close","session":"s1","provider":"kakao"}'),
    ).toBeNull();
    expect(readLoginRequest('null')).toBeNull();
    expect(readLoginRequest('kakao')).toBeNull();
    expect(readLoginRequest('')).toBeNull();
  });
});

describe('isKakaoCancel', () => {
  it('로그인 창을 닫거나 동의 화면에서 취소하면 true다', () => {
    expect(isKakaoCancel('ClientFailed(Cancelled): user cancelled')).toBe(true);
    expect(isKakaoCancel('user cancelled.')).toBe(true);
    expect(isKakaoCancel('AuthFailed(AccessDenied): User denied access')).toBe(true);
    expect(isKakaoCancel('User denied access')).toBe(true);
  });

  it('설정 오류나 네트워크 오류는 취소가 아니다', () => {
    expect(isKakaoCancel('AuthFailed(Misconfigured): invalid android_key_hash')).toBe(false);
    expect(isKakaoCancel('ClientFailed(MustInitAppKey): no message')).toBe(false);
    expect(isKakaoCancel('')).toBe(false);
  });
});
