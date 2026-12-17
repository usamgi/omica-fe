import { useQuery } from '@tanstack/react-query';

import { membersQueries } from './queries';

/** 내 알림 설정을 읽습니다. */
export function useNotificationSettings() {
  return useQuery(membersQueries.notificationSettings());
}
