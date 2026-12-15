import { describe, expect, it } from 'vitest';

import { isBrowserUrl } from './browser-url';

describe('isBrowserUrl', () => {
  it('http와 https 주소는 브라우저로 넘긴다', () => {
    expect(isBrowserUrl('https://forms.gle/abc')).toBe(true);
    expect(isBrowserUrl('http://example.com')).toBe(true);
  });

  it('다른 스킴과 주소가 아닌 글은 넘기지 않는다', () => {
    expect(isBrowserUrl('javascript:alert(1)')).toBe(false);
    expect(isBrowserUrl('intent://scan#Intent;end')).toBe(false);
    expect(isBrowserUrl('')).toBe(false);
    expect(isBrowserUrl('forms.gle/abc')).toBe(false);
  });
});
