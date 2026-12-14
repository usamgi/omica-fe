import { describe, expect, it } from 'vitest';

import { formatDotDate, toDayKey } from './date';

describe('toDayKey', () => {
  it('기기의 날짜를 YYYY-MM-DD로 쓰고 한 자리 월과 일은 앞에 0을 붙인다', () => {
    expect(toDayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('formatDotDate', () => {
  it('기기의 날짜를 YYYY.MM.DD로 쓰고 한 자리 월과 일은 앞에 0을 붙인다', () => {
    expect(formatDotDate(new Date(2027, 1, 7, 0, 0))).toBe('2027.02.07');
  });
});
