import { queryOptions } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/api-fetch';

import { servFetchChatMessages, servFetchChatUnreadCount } from './chat-services';
import type { ChatPageResponse } from './chat-types';
import { appendNewer } from './merge-chat-page';

/** 새 메시지를 확인하는 간격. 채팅은 실시간 연결이 없고 백엔드가 5초를 안내했습니다. */
const CHAT_POLL_MS = 5_000;

/** 그 사진이 내가 그룹에 들어오기 전에 올라왔으면 대화에 보이는 항목이 없어 404가 옵니다. 그때는 읽던 곳부터 엽니다. */
function fetchFirstPage(roomId: string, roomPhotoId: number | undefined, signal: AbortSignal) {
  if (roomPhotoId === undefined) return servFetchChatMessages(roomId, {}, signal);

  return servFetchChatMessages(roomId, { roomPhotoId }, signal).catch((error: unknown) => {
    if (error instanceof ApiError && error.code === 'RESOURCE_NOT_FOUND') {
      return servFetchChatMessages(roomId, {}, signal);
    }
    throw error;
  });
}

/** 그룹 채팅 도메인의 쿼리 */
export const chatQueries = {
  /**
   * 처음에는 읽던 곳부터(`roomPhotoId`를 주면 그 사진의 대화부터), 다시 읽을 때는 마지막 메시지 뒤만 받아 붙입니다.
   * 들어올 때마다 읽던 곳부터 다시 열어야 해서 화면을 떠나면 캐시를 남기지 않습니다(`gcTime: 0`).
   */
  messages: (roomId: string, roomPhotoId?: number) =>
    queryOptions({
      queryKey: ['chat', 'messages', roomId] as const,
      queryFn: async ({ client, queryKey, signal }) => {
        const lastId = client.getQueryData<ChatPageResponse>(queryKey)?.messages.at(-1)?.messageId;
        if (lastId === undefined) return fetchFirstPage(roomId, roomPhotoId, signal);

        const newer = await servFetchChatMessages(roomId, { afterId: lastId }, signal);
        // 기다리는 사이 이전 대화가 위에 붙었을 수 있어 다시 읽은 캐시에 붙인다
        const current = client.getQueryData<ChatPageResponse>(queryKey);
        return current ? appendNewer(current, newer) : newer;
      },
      staleTime: 0,
      gcTime: 0,
      refetchInterval: CHAT_POLL_MS,
    }),
  /** 채팅을 읽고 나오거나 친구가 보내면 바뀌어 그룹 상세에 들어올 때마다 읽습니다. */
  unreadCount: (roomId: string) =>
    queryOptions({
      queryKey: ['chat', 'unread', roomId] as const,
      queryFn: ({ signal }) => servFetchChatUnreadCount(roomId, signal),
      staleTime: 0,
    }),
};
