import { queryOptions, skipToken } from '@tanstack/react-query';

import { ApiError } from '@/shared/api/api-fetch';

import { servFetchChatMessages, servFetchChatUnreadCount } from './chat-services';
import type { ChatLeftView, ChatPageResponse } from './chat-types';
import { appendNewer, replaceFrom } from './merge-chat-page';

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

/** 떠난 사이 지워지거나 차단, 잠금이 바뀐 메시지가 있을 수 있어 `firstId`부터 `lastId`까지 다시 읽습니다. */
async function fetchShownRange(
  roomId: string,
  firstId: number,
  lastId: number,
  signal: AbortSignal,
) {
  let page = await servFetchChatMessages(roomId, { afterId: firstId - 1 }, signal);
  let readId = page.messages.at(-1)?.messageId;
  while (page.hasNext && readId !== undefined && readId < lastId) {
    page = appendNewer(page, await servFetchChatMessages(roomId, { afterId: readId }, signal));
    readId = page.messages.at(-1)?.messageId;
  }
  return page;
}

/** 그룹 채팅 도메인의 쿼리 */
export const chatQueries = {
  /**
   * 처음에는 읽던 곳부터(`roomPhotoId`를 주면 그 사진의 대화부터), 다시 읽을 때는 마지막 메시지 뒤만 받아 붙입니다.
   * 들어올 때마다 읽던 곳부터 다시 열어야 해서 화면을 떠나면 캐시를 남기지 않습니다(`gcTime: 0`).
   * `initialData`로 되살린 대화(`leftView`)는 처음 한 번 보던 범위를 통째로 다시 읽습니다.
   */
  messages: (roomId: string, roomPhotoId?: number) =>
    queryOptions({
      queryKey: ['chat', 'messages', roomId] as const,
      queryFn: async ({ client, queryKey, signal }) => {
        const shown = client.getQueryState<ChatPageResponse>(queryKey);
        const firstId = shown?.data?.messages[0]?.messageId;
        const lastId = shown?.data?.messages.at(-1)?.messageId;
        if (firstId === undefined || lastId === undefined) {
          return fetchFirstPage(roomId, roomPhotoId, signal);
        }

        // `initialData`는 받은 횟수에 들지 않아, 0이면 되살린 대화다
        if (shown?.dataUpdateCount === 0) {
          const fresh = await fetchShownRange(roomId, firstId, lastId, signal);
          const restored = client.getQueryData<ChatPageResponse>(queryKey);
          return restored ? replaceFrom(restored, fresh, firstId) : fresh;
        }

        const newer = await servFetchChatMessages(roomId, { afterId: lastId }, signal);
        // 기다리는 사이 이전 대화가 위에 붙었을 수 있어 다시 읽은 캐시에 붙인다
        const current = client.getQueryData<ChatPageResponse>(queryKey);
        return current ? appendNewer(current, newer) : newer;
      },
      staleTime: 0,
      gcTime: 0,
      refetchInterval: CHAT_POLL_MS,
    }),
  /**
   * 채팅을 떠날 때 화면이 `setQueryData`로 넣어 둡니다. `visitKey`는 방문 기록의 `location.key`라, 뒤로 가기로 돌아올 때만 같습니다.
   */
  leftView: (roomId: string, visitKey: string) =>
    queryOptions<ChatLeftView>({
      queryKey: ['chat', 'left-view', roomId, visitKey],
      queryFn: skipToken,
    }),
  /** 채팅을 읽고 나오거나 친구가 보내면 바뀌어 그룹 상세에 들어올 때마다 읽습니다. */
  unreadCount: (roomId: string) =>
    queryOptions({
      queryKey: ['chat', 'unread', roomId] as const,
      queryFn: ({ signal }) => servFetchChatUnreadCount(roomId, signal),
      staleTime: 0,
    }),
};
