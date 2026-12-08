import { describe, expect, it } from 'vitest';

import { isIosApp } from './is-ios-app';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 Chrome/140.0 Mobile';

describe('isIosApp', () => {
  it('iOS 앱이 붙인 이름이 있으면 iOS 앱으로 본다', () => {
    expect(isIosApp(`${IPHONE} Mobile/15E148 OmicaApp/ios`)).toBe(true);
  });

  it('Android 앱은 iOS 앱이 아니다', () => {
    expect(isIosApp(`${ANDROID} OmicaApp/android`)).toBe(false);
  });

  it('앱 밖 iPhone Safari는 iOS 앱이 아니다', () => {
    expect(isIosApp(`${IPHONE} Version/26.0 Mobile/15E148 Safari/604.1`)).toBe(false);
  });

  it('플랫폼 없이 앱 이름만 있으면 iOS 앱으로 보지 않는다', () => {
    expect(isIosApp(`${IPHONE} Mobile/15E148 OmicaApp`)).toBe(false);
  });

  it('user agent가 비어 있으면 iOS 앱이 아니다', () => {
    expect(isIosApp('')).toBe(false);
  });
});
