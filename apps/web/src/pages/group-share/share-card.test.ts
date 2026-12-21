import { describe, expect, it } from 'vitest';

import { formatShareDate, shareGridColumns } from './share-card';

describe('formatShareDate', () => {
  it('월. 일 (요일) 꼴로 바꾼다', () => {
    expect(formatShareDate('2026-11-26')).toBe('11. 26 (목)');
    expect(formatShareDate('2026-11-29')).toBe('11. 29 (일)');
  });
});

describe('shareGridColumns', () => {
  it('4칸까지는 시안대로 2열이다', () => {
    expect(shareGridColumns(1)).toBe(2);
    expect(shareGridColumns(4)).toBe(2);
  });

  it('5칸부터 9칸까지는 3열, 10칸은 4열로 한 장에 담는다', () => {
    expect(shareGridColumns(5)).toBe(3);
    expect(shareGridColumns(9)).toBe(3);
    expect(shareGridColumns(10)).toBe(4);
  });
});
