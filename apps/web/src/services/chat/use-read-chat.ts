import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servReadChat } from './chat-services';
import { chatQueries } from './queries';

/**
 * @description 여기까지 읽었다고 알리고, 그룹 상세 채팅 버튼의 점을 다시 읽습니다. 사용자가 누른 동작이 아니라 실패를 알리지 않습니다.
 * @public
 */
export function useReadChat(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: number) => servReadChat(roomId, messageId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chatQueries.unreadCount(roomId).queryKey });
    },
    meta: { isSilent: true },
  });
}
