import { describe, expect, it } from 'vitest';

import { isSwipeBack } from './swipe-back';

describe('isSwipeBack', () => {
  it('충분히 밀면 느려도 돌아간다', () => {
    expect(isSwipeBack(80, 0)).toBe(true);
  });

  it('짧아도 빠르게 튕기면 돌아간다', () => {
    expect(isSwipeBack(30, 500)).toBe(true);
  });

  it('조금 밀다 멈추면 돌아가지 않는다', () => {
    expect(isSwipeBack(79, 100)).toBe(false);
  });

  it('빨라도 거의 움직이지 않았으면 돌아가지 않는다', () => {
    expect(isSwipeBack(29, 2000)).toBe(false);
  });

  it('멀리 밀었어도 왼쪽으로 빠르게 되돌리며 놓으면 돌아가지 않는다', () => {
    expect(isSwipeBack(200, -500)).toBe(false);
  });

  it('놓을 때 살짝 왼쪽으로 움직인 정도는 돌아간다', () => {
    expect(isSwipeBack(90, -100)).toBe(true);
  });
});
