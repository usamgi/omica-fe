import { describe, expect, it } from 'vitest';

import { formatCountdown, msUntilKstMidnight } from './countdown';

const HOUR_MS = 60 * 60 * 1000;

describe('msUntilKstMidnight', () => {
  it('한국 시간 오전 11시 57분 48초면 12시간 2분 12초가 남는다', () => {
    const now = Date.parse('2026-12-08T11:57:48+09:00');

    expect(formatCountdown(msUntilKstMidnight(now))).toBe('12:02:12');
  });

  it('기기 시간대가 아니라 한국 시간으로 센다', () => {
    const now = Date.parse('2026-12-08T14:00:00Z');

    expect(msUntilKstMidnight(now)).toBe(HOUR_MS);
  });

  it('자정 1초 전이면 1초가 남는다', () => {
    const now = Date.parse('2026-12-08T23:59:59+09:00');

    expect(msUntilKstMidnight(now)).toBe(1000);
  });

  it('정확히 자정이면 다음 자정까지 하루가 남는다', () => {
    const now = Date.parse('2026-12-09T00:00:00+09:00');

    expect(msUntilKstMidnight(now)).toBe(24 * HOUR_MS);
  });
});

describe('formatCountdown', () => {
  it('한 자리 수는 0을 붙인다', () => {
    expect(formatCountdown(HOUR_MS + 2 * 60 * 1000 + 3 * 1000)).toBe('01:02:03');
  });

  it('초 아래는 버린다', () => {
    expect(formatCountdown(1999)).toBe('00:00:01');
  });

  it('음수는 0으로 본다', () => {
    expect(formatCountdown(-500)).toBe('00:00:00');
  });
});
