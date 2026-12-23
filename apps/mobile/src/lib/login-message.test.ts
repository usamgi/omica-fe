import { describe, expect, it } from 'vitest';

import { isKakaoCancel, readLoginProvider } from './login-message';

describe('readLoginProvider', () => {
  it('카카오와 구글 로그인 요청에서 공급자를 돌려준다', () => {
    expect(readLoginProvider('{"type":"social-login","provider":"kakao"}')).toBe('kakao');
    expect(readLoginProvider('{"type":"social-login","provider":"google"}')).toBe('google');
  });

  it('모르는 공급자이거나 공급자가 없으면 무시한다', () => {
    expect(readLoginProvider('{"type":"social-login","provider":"apple"}')).toBeNull();
    expect(readLoginProvider('{"type":"social-login"}')).toBeNull();
  });

  it('로그인 요청이 아니거나 JSON 객체가 아니면 무시한다', () => {
    expect(readLoginProvider('{"type":"camera-close","provider":"kakao"}')).toBeNull();
    expect(readLoginProvider('null')).toBeNull();
    expect(readLoginProvider('kakao')).toBeNull();
    expect(readLoginProvider('')).toBeNull();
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
