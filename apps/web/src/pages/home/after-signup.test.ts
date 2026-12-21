import { describe, expect, it } from 'vitest';

import { HOME_AFTER_SIGNUP_STATE, isAfterSignup } from './after-signup';

describe('isAfterSignup', () => {
  it('가입을 마치고 넘긴 state면 true다', () => {
    expect(isAfterSignup(HOME_AFTER_SIGNUP_STATE)).toBe(true);
  });

  it('state가 없거나 다른 값이면 false다', () => {
    expect(isAfterSignup(null)).toBe(false);
    expect(isAfterSignup(undefined)).toBe(false);
    expect(isAfterSignup({ fromLogin: true })).toBe(false);
  });
});
