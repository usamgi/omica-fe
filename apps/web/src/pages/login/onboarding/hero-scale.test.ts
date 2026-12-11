import { describe, expect, it } from 'vitest';

import { fitHeroScale, HERO_HEIGHT, MIN_HERO_SCALE } from './hero-scale';

describe('fitHeroScale', () => {
  it('히어로가 시안 크기로 다 들어가면 줄이지 않는다', () => {
    expect(fitHeroScale(HERO_HEIGHT + 120, 120)).toBe(1);
    expect(fitHeroScale(900, 120)).toBe(1);
  });

  it('모자라면 남는 높이에 맞춰 줄인다', () => {
    expect(fitHeroScale(HERO_HEIGHT * 0.75 + 120, 120)).toBeCloseTo(0.75);
  });

  it('아주 좁아도 정해 둔 최소 비율보다 작게는 줄이지 않는다', () => {
    expect(fitHeroScale(200, 120)).toBe(MIN_HERO_SCALE);
    expect(fitHeroScale(0, 120)).toBe(MIN_HERO_SCALE);
  });
});
