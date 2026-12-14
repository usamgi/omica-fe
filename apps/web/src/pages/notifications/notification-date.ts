import { DAY_MS, HOUR_MS, MINUTE_MS, toDayKey } from '@/shared/lib/date';

/** 이 날수까지는 "N일 전"으로, 넘으면 날짜로 적습니다. */
const MAX_RELATIVE_DAYS = 7;

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** `from`의 날짜에서 `to`의 날짜까지 달력으로 며칠인지. 자정을 넘으면 하루입니다. */
export function daysBetween(from: Date, to: Date) {
  return Math.round((startOfDay(to) - startOfDay(from)) / DAY_MS);
}

/**
 * @description 알림 카드에 적는 시간
 *
 * @remarks
 * 1분 미만은 "방금", 그 뒤로 오늘 안이면 "N분 전", "N시간 전"입니다. 어제(자정 기준 달력 하루 전)는 "어제", 2~7일 전은 "N일 전", 8일 이상은 `YY.MM.DD`입니다(NOT-01c).
 * @internal
 */
export function formatNotificationTime(createdAt: Date, now: Date) {
  const days = daysBetween(createdAt, now);

  if (days <= 0) {
    const elapsed = now.getTime() - createdAt.getTime();
    if (elapsed < MINUTE_MS) return '방금';
    if (elapsed < HOUR_MS) return `${Math.floor(elapsed / MINUTE_MS)}분 전`;
    return `${Math.floor(elapsed / HOUR_MS)}시간 전`;
  }
  if (days === 1) return '어제';
  if (days <= MAX_RELATIVE_DAYS) return `${days}일 전`;

  const [year, month, day] = toDayKey(createdAt).split('-');
  return `${year.slice(2)}.${month}.${day}`;
}
