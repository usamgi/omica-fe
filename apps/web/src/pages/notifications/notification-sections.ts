import type { NotificationResponse } from '@/services/notifications/notification-types';

import { daysBetween } from './notification-date';

export type SectionLabel = '오늘' | '어제' | '이전';

export interface NotificationSection {
  label: SectionLabel;
  /** 최근 알림부터 */
  notifications: NotificationResponse[];
}

const SECTION_ORDER: SectionLabel[] = ['오늘', '어제', '이전'];

function sectionOf(createdAt: Date, now: Date): SectionLabel {
  const days = daysBetween(createdAt, now);
  if (days <= 0) return '오늘';
  if (days === 1) return '어제';
  return '이전';
}

/**
 * @description 알림을 오늘, 어제, 이전 세 묶음으로 나눕니다.
 *
 * @remarks
 * 묶음 안은 최근 알림부터입니다. 알림이 없는 묶음은 뺍니다. 날짜는 그 기기의 자정으로 가릅니다(NOT-01c).
 * @internal
 */
export function groupNotifications(notifications: NotificationResponse[], now: Date) {
  const newestFirst = [...notifications].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );

  return SECTION_ORDER.map((label): NotificationSection => ({
    label,
    notifications: newestFirst.filter(
      (notification) => sectionOf(new Date(notification.createdAt), now) === label,
    ),
  })).filter((section) => section.notifications.length > 0);
}
