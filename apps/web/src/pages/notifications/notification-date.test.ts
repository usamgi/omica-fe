import { describe, expect, it } from 'vitest';

import { daysBetween, formatNotificationTime, toDayKey } from './notification-date';

const NOW = new Date(2026, 11, 11, 15, 0);

describe('formatNotificationTime', () => {
  it('1분이 안 됐으면 "방금"이다', () => {
    expect(formatNotificationTime(new Date(2026, 11, 11, 14, 59, 1), NOW)).toBe('방금');
  });

  it('1분부터 59분까지는 "N분 전"이다', () => {
    expect(formatNotificationTime(new Date(2026, 11, 11, 14, 59), NOW)).toBe('1분 전');
    expect(formatNotificationTime(new Date(2026, 11, 11, 14, 0, 1), NOW)).toBe('59분 전');
  });

  it('1시간이 넘고 오늘 안이면 "N시간 전"이다', () => {
    expect(formatNotificationTime(new Date(2026, 11, 11, 14, 0), NOW)).toBe('1시간 전');
    expect(formatNotificationTime(new Date(2026, 11, 11, 0, 0), NOW)).toBe('15시간 전');
  });

  it('자정을 넘었으면 1시간 전이라도 "어제"다', () => {
    const justAfterMidnight = new Date(2026, 11, 11, 0, 30);

    expect(formatNotificationTime(new Date(2026, 11, 10, 23, 50), justAfterMidnight)).toBe('어제');
  });

  it('2일부터 7일 전까지는 "N일 전"이다', () => {
    expect(formatNotificationTime(new Date(2026, 11, 9, 20, 0), NOW)).toBe('2일 전');
    expect(formatNotificationTime(new Date(2026, 11, 4, 9, 0), NOW)).toBe('7일 전');
  });

  it('8일 전부터는 YY.MM.DD로 적는다', () => {
    expect(formatNotificationTime(new Date(2026, 11, 3, 9, 0), NOW)).toBe('26.12.03');
    expect(formatNotificationTime(new Date(2026, 10, 28, 9, 0), NOW)).toBe('26.11.28');
  });

  it('기기 시계가 늦어 알림이 앞날이어도 "방금"이다', () => {
    expect(formatNotificationTime(new Date(2026, 11, 11, 15, 5), NOW)).toBe('방금');
  });
});

describe('daysBetween', () => {
  it('시간이 아니라 달력 날짜로 센다', () => {
    expect(daysBetween(new Date(2026, 11, 10, 23, 59), new Date(2026, 11, 11, 0, 1))).toBe(1);
    expect(daysBetween(new Date(2026, 11, 11, 0, 0), new Date(2026, 11, 11, 23, 59))).toBe(0);
  });

  it('달과 해가 바뀌어도 날수를 센다', () => {
    expect(daysBetween(new Date(2026, 11, 31), new Date(2027, 0, 2))).toBe(2);
  });
});

describe('toDayKey', () => {
  it('그 기기의 날짜를 YYYY-MM-DD로 적는다', () => {
    expect(toDayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });
});
