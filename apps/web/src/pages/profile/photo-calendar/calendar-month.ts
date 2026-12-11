import type { CalendarMonth } from '@/pages/profile/profile-types';

/** 사진 달력에서 이번 달 앞으로 볼 수 있는 달 수. 서버가 이만큼만 줍니다. */
export const VIEWABLE_PAST_MONTHS = 11;

const MONTHS_PER_YEAR = 12;

/** 날짜가 속한 달을 돌려줍니다. */
export function toCalendarMonth(date: Date): CalendarMonth {
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

/** `delta`달 뒤(음수면 앞)의 달을 돌려줍니다. 해가 바뀌면 연도도 바뀝니다. */
export function shiftMonth({ year, month }: CalendarMonth, delta: number): CalendarMonth {
  const index = year * MONTHS_PER_YEAR + (month - 1) + delta;
  return { year: Math.floor(index / MONTHS_PER_YEAR), month: (index % MONTHS_PER_YEAR) + 1 };
}

/** `from`이 `to`보다 몇 달 앞인지 돌려줍니다. 같은 달이면 0입니다. */
export function monthsBetween(from: CalendarMonth, to: CalendarMonth) {
  return (to.year - from.year) * MONTHS_PER_YEAR + (to.month - from.month);
}
