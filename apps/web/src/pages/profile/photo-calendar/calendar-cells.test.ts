import { describe, expect, it } from 'vitest';

import { getCalendarCells } from './calendar-cells';

describe('getCalendarCells', () => {
  it('일요일에 시작하는 달은 앞을 비우지 않고 마지막 주 뒤를 채운다', () => {
    const cells = getCalendarCells(2026, 11);

    expect(cells.slice(0, 2)).toEqual([1, 2]);
    expect(cells.slice(28)).toEqual([29, 30, null, null, null, null, null]);
  });

  it('첫날의 요일만큼 앞을 비운다', () => {
    // 2026년 12월 1일은 화요일이다
    const cells = getCalendarCells(2026, 12);

    expect(cells.slice(0, 3)).toEqual([null, null, 1]);
  });

  it('토요일에 끝나는 달은 뒤를 채우지 않는다', () => {
    // 2026년 10월 31일은 토요일이다
    const cells = getCalendarCells(2026, 10);

    expect(cells.at(-1)).toBe(31);
    expect(cells.length % 7).toBe(0);
  });

  it('윤년의 2월은 29일까지 있다', () => {
    expect(getCalendarCells(2028, 2)).toContain(29);
    expect(getCalendarCells(2027, 2)).not.toContain(29);
  });
});
