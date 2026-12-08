const DAYS_PER_WEEK = 7;

/**
 * 한 달을 일요일부터 시작하는 주들로 나눈 날짜 칸을 돌려줍니다.
 *
 * @param year 연도
 * @param month 1부터 12까지의 월
 * @returns 날짜 숫자와, 첫 주 앞과 마지막 주 뒤를 채우는 `null`. 길이는 항상 `DAYS_PER_WEEK`의 배수입니다.
 */
export function getCalendarCells(year: number, month: number): (number | null)[] {
  const leadingBlanks = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(leadingBlanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const trailingBlanks = (DAYS_PER_WEEK - (cells.length % DAYS_PER_WEEK)) % DAYS_PER_WEEK;

  return [...cells, ...Array<null>(trailingBlanks).fill(null)];
}
