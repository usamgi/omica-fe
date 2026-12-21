import { describe, expect, it } from 'vitest';

import { objectParticle } from './object-particle';

describe('objectParticle', () => {
  it('받침이 있으면 "을"이다', () => {
    expect(objectParticle('하늘')).toBe('을');
  });

  it('받침이 없으면 "를"이다', () => {
    expect(objectParticle('바다')).toBe('를');
  });

  it('한글로 끝나지 않으면 "을(를)"이다', () => {
    expect(objectParticle('sky')).toBe('을(를)');
  });
});
