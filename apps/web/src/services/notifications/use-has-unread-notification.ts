import { useQuery } from '@tanstack/react-query';

import type { UnreadCountResponse } from './notification-types';
import { notificationQueries } from './queries';

function selectHasUnread(response: UnreadCountResponse) {
  return response.hasUnread;
}

/** 읽지 않은 알림이 있는지. 읽는 중이거나 실패하면 `false`라 홈을 막지 않습니다. */
export function useHasUnreadNotification() {
  const { data } = useQuery({ ...notificationQueries.unreadCount(), select: selectHasUnread });

  return data ?? false;
}
