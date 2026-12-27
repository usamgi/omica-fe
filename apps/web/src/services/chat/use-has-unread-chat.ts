import { useQuery } from '@tanstack/react-query';

import { chatQueries } from './queries';

/**
 * @description 그 그룹에 안 읽은 채팅이 있는지 알려 줍니다. 읽는 중이거나 실패하면 `false`입니다.
 * @public
 */
export function useHasUnreadChat(roomId: string) {
  const { data } = useQuery(chatQueries.unreadCount(roomId));

  return (data?.unreadCount ?? 0) > 0;
}
