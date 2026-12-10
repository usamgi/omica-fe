import { describe, expect, it } from 'vitest';

import { dragOffset, settleIndex } from './swipe';

describe('dragOffset', () => {
  it('넘길 사진이 있는 쪽으로는 손가락을 그대로 따라간다', () => {
    expect(dragOffset(-100, 0, 3)).toBe(-100);
    expect(dragOffset(100, 1, 3)).toBe(100);
  });

  it('첫 장에서 오른쪽, 마지막 장에서 왼쪽으로 당기면 35%만 따라간다', () => {
    expect(dragOffset(100, 0, 3)).toBe(35);
    expect(dragOffset(-100, 2, 3)).toBe(-35);
  });

  it('1장뿐이면 어느 쪽으로든 35%만 따라간다', () => {
    expect(dragOffset(100, 0, 1)).toBe(35);
    expect(dragOffset(-100, 0, 1)).toBe(-35);
  });
});

describe('settleIndex', () => {
  it('왼쪽으로 60px 이상 밀면 다음 장, 오른쪽으로 밀면 이전 장이다', () => {
    expect(settleIndex(-60, 0, 3)).toBe(1);
    expect(settleIndex(60, 2, 3)).toBe(1);
  });

  it('60px 미만이면 제자리다', () => {
    expect(settleIndex(-59, 0, 3)).toBe(0);
    expect(settleIndex(59, 2, 3)).toBe(2);
  });

  it('첫 장에서 이전으로, 마지막 장에서 다음으로는 넘어가지 않는다', () => {
    expect(settleIndex(200, 0, 3)).toBe(0);
    expect(settleIndex(-200, 2, 3)).toBe(2);
  });
});
