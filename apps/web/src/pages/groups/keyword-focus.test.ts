import { describe, expect, it } from 'vitest';

import { findFocusPosition, getFocusRatio, getShifts } from './keyword-focus';

describe('findFocusPosition', () => {
  const centers = [100, 200, 400];

  it('키워드 가운데에 오면 그 순서를, 사이에 있으면 비율만큼 더한 값을 준다', () => {
    expect(findFocusPosition(centers, 200)).toBe(1);
    expect(findFocusPosition(centers, 300)).toBe(1.5);
  });

  it('양 끝을 넘겨 끌어도 끝 키워드에 머문다', () => {
    expect(findFocusPosition(centers, 20)).toBe(0);
    expect(findFocusPosition(centers, 900)).toBe(2);
  });
});

describe('getFocusRatio', () => {
  it('가운데에서 멀어질수록 줄고 옆 자리부터는 0이다', () => {
    expect(getFocusRatio(1, 1)).toBe(1);
    expect(getFocusRatio(1, 1.25)).toBe(0.75);
    expect(getFocusRatio(1, 2)).toBe(0);
    expect(getFocusRatio(1, 5)).toBe(0);
  });
});

describe('getShifts', () => {
  it('가운데 키워드는 그대로 두고 양옆을 늘어난 폭의 절반씩 민다', () => {
    expect(getShifts([0, 60, 0], 1)).toEqual([-30, 0, 30]);
  });

  it('두 키워드 사이에서는 그 중간 지점이 움직이지 않는다', () => {
    const [left, right] = getShifts([20, 40], 0.5);
    expect(left + right).toBe(0);
    expect(right - left).toBe(30);
  });
});
