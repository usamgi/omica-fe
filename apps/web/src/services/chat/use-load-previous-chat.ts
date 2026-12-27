import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servFetchChatMessages } from './chat-services';
import { prependOlder } from './merge-chat-page';
import { chatQueries } from './queries';

/**
 * @description 지금 보이는 첫 메시지보다 앞선 대화를 한 쪽 읽어 위에 붙입니다.
 * @public
 */
export function useLoadPreviousChat(roomId: string) {
  const queryClient = useQueryClient();
  const { queryKey } = chatQueries.messages(roomId);

  return useMutation({
    mutationFn: (beforeId: number) => servFetchChatMessages(roomId, { beforeId }),
    onSuccess: (older) => {
      queryClient.setQueryData(queryKey, (current) => current && prependOlder(current, older));
    },
  });
}
