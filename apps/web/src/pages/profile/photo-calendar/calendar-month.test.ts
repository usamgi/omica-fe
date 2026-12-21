import { describe, expect, it } from 'vitest';

import { monthsBetween, shiftMonth, toCalendarMonth } from './calendar-month';

describe('calendar-month', () => {
  it('날짜가 속한 달을 1부터 12까지로 돌려준다', () => {
    expect(toCalendarMonth(new Date(2026, 0, 31))).toEqual({ year: 2026, month: 1 });
  });

  it('달을 옮기면 해가 바뀌는 것까지 따라간다', () => {
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
    expect(shiftMonth({ year: 2025, month: 12 }, 1)).toEqual({ year: 2026, month: 1 });
    expect(shiftMonth({ year: 2026, month: 11 }, -11)).toEqual({ year: 2025, month: 12 });
  });

  it('두 달 사이가 몇 달인지 센다', () => {
    expect(monthsBetween({ year: 2025, month: 12 }, { year: 2026, month: 11 })).toBe(11);
    expect(monthsBetween({ year: 2026, month: 11 }, { year: 2026, month: 11 })).toBe(0);
  });
});
