import { describe, expect, it } from 'vitest';

import { formatTakenAt } from './format-taken-at';

describe('formatTakenAt', () => {
  it('오후 시간은 12시간제로 바꾼다', () => {
    expect(formatTakenAt('2026-11-10T15:12')).toBe('11월 10일 · 오후 3:12');
  });

  it('분이 한 자리면 앞에 0을 붙인다', () => {
    expect(formatTakenAt('2026-11-02T08:05')).toBe('11월 2일 · 오전 8:05');
  });

  it('자정은 오전 12시, 정오는 오후 12시다', () => {
    expect(formatTakenAt('2026-11-21T00:30')).toBe('11월 21일 · 오전 12:30');
    expect(formatTakenAt('2026-11-21T12:00')).toBe('11월 21일 · 오후 12:00');
  });
});
