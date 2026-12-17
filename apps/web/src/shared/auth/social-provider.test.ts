import { describe, expect, it } from 'vitest';

import { isProviderVisible, isServerSocialProvider, toSocialProvider } from './social-provider';

const IOS_APP = 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148 OmicaApp/ios';
const ANDROID_APP = 'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 OmicaApp/android';
const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Version/26.0 Safari/604.1';

describe('isServerSocialProvider', () => {
  it('카카오와 Google은 백엔드로 로그인한다', () => {
    expect(isServerSocialProvider('kakao')).toBe(true);
    expect(isServerSocialProvider('google')).toBe(true);
  });

  it('Apple은 백엔드에 아직 없다', () => {
    expect(isServerSocialProvider('apple')).toBe(false);
  });
});

describe('isProviderVisible', () => {
  it('카카오와 Google은 어디서나 보인다', () => {
    for (const userAgent of [IOS_APP, ANDROID_APP, IPHONE_SAFARI, '']) {
      expect(isProviderVisible('kakao', userAgent)).toBe(true);
      expect(isProviderVisible('google', userAgent)).toBe(true);
    }
  });

  it('Apple은 iOS 앱에서만 보인다', () => {
    expect(isProviderVisible('apple', IOS_APP)).toBe(true);
  });

  it('Android 앱과 앱 밖 브라우저에서는 Apple이 보이지 않는다', () => {
    expect(isProviderVisible('apple', ANDROID_APP)).toBe(false);
    expect(isProviderVisible('apple', IPHONE_SAFARI)).toBe(false);
  });
});

describe('toSocialProvider', () => {
  it('서버의 대문자 공급자를 바꾼다', () => {
    expect(toSocialProvider('KAKAO')).toBe('kakao');
    expect(toSocialProvider('GOOGLE')).toBe('google');
    expect(toSocialProvider('APPLE')).toBe('apple');
  });

  it('모르는 공급자나 빈 값이면 null이다', () => {
    expect(toSocialProvider('NAVER')).toBeNull();
    expect(toSocialProvider('')).toBeNull();
    expect(toSocialProvider(null)).toBeNull();
  });
});
