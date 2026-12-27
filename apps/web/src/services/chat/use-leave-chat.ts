import { useEffect } from 'react';

import { servLeaveChat } from './chat-services';

/**
 * @description 채팅 화면을 떠날 때 서버에 알려 채팅 푸시를 바로 다시 받게 합니다. 실패해도 서버가 20초 뒤 스스로 켭니다.
 * @public
 */
export function useLeaveChat(roomId: string) {
  useEffect(
    () => () => {
      servLeaveChat(roomId).catch(() => undefined);
    },
    [roomId],
  );
}
