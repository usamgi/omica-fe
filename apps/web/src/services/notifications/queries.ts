import { queryOptions } from '@tanstack/react-query';

import { servFetchUnreadCount } from './notification-services';

/** 홈에 다시 들어오면 새로 읽습니다. */
const UNREAD_STALE_TIME_MS = 30_000;

/** 알림 도메인의 쿼리 */
export const notificationQueries = {
  unreadCount: () =>
    queryOptions({
      queryKey: ['notifications', 'unread'] as const,
      queryFn: ({ signal }) => servFetchUnreadCount(signal),
      staleTime: UNREAD_STALE_TIME_MS,
    }),
};
