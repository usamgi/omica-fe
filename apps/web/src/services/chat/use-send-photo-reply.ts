import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servSendChatMessage } from './chat-services';
import { chatQueries } from './queries';

interface PhotoReply {
  photoId: string;
  content: string;
}

/**
 * @description 사진에 답글을 달아 그룹 채팅에 보냅니다.
 *
 * @remarks 사진 상세는 실패를 사진 위 토스트로 알리므로 화면 아래 공통 토스트는 띄우지 않습니다(`isSilent`). 부르는 화면이 `onError`로 알립니다.
 * @public
 */
export function useSendPhotoReply(roomId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ photoId, content }: PhotoReply) => servSendChatMessage(roomId, content, photoId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chatQueries.unreadCount(roomId).queryKey });
    },
    meta: { isSilent: true },
  });
}
