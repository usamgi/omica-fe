import { describe, expect, it } from 'vitest';

import { isInApp } from './is-in-app';

describe('isInApp', () => {
  it('user agent에 앱 이름이 붙어 있으면 앱으로 본다', () => {
    expect(isInApp('Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148 OmicaApp')).toBe(true);
  });

  it('일반 브라우저 user agent는 앱이 아니다', () => {
    expect(isInApp('Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Version/18.0 Safari/604.1')).toBe(
      false,
    );
  });

  it('user agent가 비어 있으면 앱이 아니다', () => {
    expect(isInApp('')).toBe(false);
  });
});
