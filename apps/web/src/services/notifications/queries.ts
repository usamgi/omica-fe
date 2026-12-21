import { queryOptions } from '@tanstack/react-query';

import { PHOTO_URL_CACHE } from '@/services/photo-url-cache';

import { servFetchNotifications, servFetchUnreadCount } from './notification-services';

/** 홈에 다시 들어오면 새로 읽습니다. */
const UNREAD_STALE_TIME_MS = 30_000;

/** 한 번에 읽는 알림 수. 서버가 받는 최대이고, 30일치 알림이 대부분 한 번에 들어옵니다. */
const NOTIFICATION_PAGE_SIZE = 100;

/** 알림 도메인의 쿼리 */
export const notificationQueries = {
  unreadCount: () =>
    queryOptions({
      queryKey: ['notifications', 'unread'] as const,
      queryFn: ({ signal }) => servFetchUnreadCount(signal),
      staleTime: UNREAD_STALE_TIME_MS,
    }),
  /** 알림 화면에 들어올 때마다 새로 읽습니다. 썸네일이 서명 URL이라 사진 URL 캐시 규칙을 따릅니다. */
  list: () =>
    queryOptions({
      queryKey: ['notifications', 'list'] as const,
      queryFn: ({ signal }) => servFetchNotifications(NOTIFICATION_PAGE_SIZE, signal),
      staleTime: 0,
      ...PHOTO_URL_CACHE,
    }),
};
