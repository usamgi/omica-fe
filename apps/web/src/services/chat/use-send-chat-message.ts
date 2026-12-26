import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servSendChatMessage } from './chat-services';
import { chatQueries } from './queries';

/**
 * @description 메시지를 보내고, 보낸 메시지가 보일 때까지 새 대화를 읽습니다.
 *
 * @remarks
 * 보낸 응답을 바로 붙이지 않습니다. 마지막 확인 뒤에 온 친구 메시지가 있으면 내 메시지 번호가 그것을 앞질러 영영 못 받습니다.
 * @public
 */
export function useSendChatMessage(roomId: string) {
  const queryClient = useQueryClient();
  const { queryKey } = chatQueries.messages(roomId);

  return useMutation({
    mutationFn: (content: string) => servSendChatMessage(roomId, content),
    onSuccess: async () => {
      let hasMore = true;
      while (hasMore) {
        await queryClient.refetchQueries({ queryKey });
        const state = queryClient.getQueryState(queryKey);
        hasMore = state?.status === 'success' && state.data?.hasNext === true;
      }
    },
    meta: { messages: { NOT_ROOM_MEMBER: '그룹 멤버만 보낼 수 있어요' } },
  });
}
