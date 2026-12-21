import { describe, expect, it } from 'vitest';

import { formatDotDate, toDayKey, toKstDayKey } from './date';

describe('toDayKey', () => {
  it('기기의 날짜를 YYYY-MM-DD로 쓰고 한 자리 월과 일은 앞에 0을 붙인다', () => {
    expect(toDayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});

describe('toKstDayKey', () => {
  it('UTC로는 전날이어도 한국 시간 자정이 지났으면 다음 날이다', () => {
    expect(toKstDayKey(Date.parse('2026-12-15T15:00:00Z'))).toBe('2026-12-16');
  });

  it('한국 시간 자정 직전은 아직 그날이다', () => {
    expect(toKstDayKey(Date.parse('2026-12-15T14:59:59Z'))).toBe('2026-12-15');
  });
});

describe('formatDotDate', () => {
  it('기기의 날짜를 YYYY.MM.DD로 쓰고 한 자리 월과 일은 앞에 0을 붙인다', () => {
    expect(formatDotDate(new Date(2027, 1, 7, 0, 0))).toBe('2027.02.07');
  });
});
