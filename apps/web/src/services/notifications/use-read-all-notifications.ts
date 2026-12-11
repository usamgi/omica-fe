import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servReadAllNotifications } from './notification-services';
import { notificationQueries } from './queries';

/**
 * @description 알림을 모두 읽음으로 바꾸고 홈 종의 안 읽음 점을 다시 읽습니다.
 *
 * @remarks 실패해도 알림 화면을 막지 않도록 토스트를 띄우지 않습니다. 다음에 들어오면 다시 부릅니다.
 * @public
 */
export function useReadAllNotifications() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: servReadAllNotifications,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: notificationQueries.unreadCount().queryKey }),
    meta: { isSilent: true },
  });
}
