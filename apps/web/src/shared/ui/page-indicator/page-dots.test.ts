import { describe, expect, it } from 'vitest';

import { getPageDots } from './page-dots';

/** 시안의 표기대로 막대 ▬, 보통 점 ●, 작은 점 · 으로 바꿔 읽기 쉽게 비교합니다. */
function draw(count: number, current: number) {
  const symbols = { current: '▬', normal: '●', small: '·' };
  return getPageDots(count, current)
    .dots.map((dot) => symbols[dot])
    .join('');
}

describe('getPageDots', () => {
  it('5장 이하면 장 수만큼 점을 그리고 지금 장만 막대다', () => {
    expect(draw(3, 0)).toBe('▬●●');
    expect(draw(5, 4)).toBe('●●●●▬');
  });

  it('7장이면 점은 늘 5개이고 넘길수록 시안의 순서대로 바뀐다', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((current) => draw(7, current))).toEqual([
      '▬●●●·',
      '●▬●●·',
      '●●▬●·',
      '·●▬●·',
      '·●▬●●',
      '·●●▬●',
      '·●●●▬',
    ]);
  });

  it('6장이면 가운데 구간 없이 한 번만 창이 옮겨 간다', () => {
    expect([0, 1, 2, 3, 4, 5].map((current) => draw(6, current))).toEqual([
      '▬●●●·',
      '●▬●●·',
      '●●▬●·',
      '·●▬●●',
      '·●●▬●',
      '·●●●▬',
    ]);
  });

  it('창이 옮겨 갈 때만 첫 칸의 장 번호가 바뀐다', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((current) => getPageDots(7, current).start)).toEqual([
      0, 0, 0, 1, 2, 2, 2,
    ]);
  });
});
