import { describe, expect, it } from 'vitest';

import { nextSlideIndex, slideIndexFromScroll } from './slide-index';

describe('nextSlideIndex', () => {
  it('다음 슬라이드로 넘긴다', () => {
    expect(nextSlideIndex(0, 3)).toBe(1);
  });

  it('마지막 슬라이드 다음은 처음이다', () => {
    expect(nextSlideIndex(2, 3)).toBe(0);
  });
});

describe('slideIndexFromScroll', () => {
  it('스크롤 위치를 슬라이드 폭으로 나눈 칸을 돌려준다', () => {
    expect(slideIndexFromScroll(804, 402, 3)).toBe(2);
  });

  it('스와이프 도중에는 절반을 넘긴 쪽을 고른다', () => {
    expect(slideIndexFromScroll(200, 402, 3)).toBe(0);
    expect(slideIndexFromScroll(202, 402, 3)).toBe(1);
  });

  it('바운스로 범위를 벗어나도 처음과 마지막 안에 둔다', () => {
    expect(slideIndexFromScroll(-40, 402, 3)).toBe(0);
    expect(slideIndexFromScroll(900, 402, 3)).toBe(2);
  });

  it('폭이 0이면 처음 슬라이드다', () => {
    expect(slideIndexFromScroll(100, 0, 3)).toBe(0);
  });
});
