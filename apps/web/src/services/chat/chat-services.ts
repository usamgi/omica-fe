import { apiFetch } from '@/shared/api/api-fetch';

import type {
  ChatCursor,
  ChatMessageResponse,
  ChatPageResponse,
  ChatUnreadCountResponse,
} from './chat-types';

/**
 * @description 그룹 채팅을 읽습니다. 부르고 20초 동안은 이 그룹의 채팅 푸시가 오지 않습니다.
 * @throws {ApiError} `NOT_ROOM_MEMBER`는 멤버가 아닐 때, `RESOURCE_NOT_FOUND`는 그룹이 없거나 `roomPhotoId`의 사진에 걸린 항목이 내게 보이지 않을 때입니다.
 * @public
 */
export function servFetchChatMessages(roomId: string, cursor: ChatCursor, signal?: AbortSignal) {
  const query = Object.entries(cursor)
    .map(([name, id]) => `?${name}=${id}`)
    .join('');
  return apiFetch<ChatPageResponse>(`/api/v1/rooms/${roomId}/chat/messages${query}`, { signal });
}

/**
 * @description 메시지를 보냅니다. `photoId`를 주면 그 사진에 다는 답글입니다. 보내면 내 읽음 위치도 그 메시지로 옮겨집니다.
 * @throws {ApiError} `NOT_ROOM_MEMBER`는 그 사이 그룹을 나갔을 때, `TEXT_NOT_ALLOWED`는 금칙어가 있을 때, `PHOTO_DELETED`는 답글을 달 사진이 지워졌을 때입니다.
 * @public
 */
export function servSendChatMessage(roomId: string, content: string, photoId?: string) {
  return apiFetch<ChatMessageResponse>(`/api/v1/rooms/${roomId}/chat/messages`, {
    method: 'POST',
    body: { content, photoId },
  });
}

/** 여기까지 읽었다고 알립니다. 서버는 지금 위치보다 앞이면 무시합니다. */
export function servReadChat(roomId: string, messageId: number) {
  return apiFetch<void>(`/api/v1/rooms/${roomId}/chat/read`, {
    method: 'PUT',
    body: { messageId },
  });
}

/** 안 읽은 메시지 수를 읽습니다. 내가 보낸 것은 세지 않습니다. */
export function servFetchChatUnreadCount(roomId: string, signal?: AbortSignal) {
  return apiFetch<ChatUnreadCountResponse>(`/api/v1/rooms/${roomId}/chat/unread-count`, { signal });
}

/** 채팅 화면을 떠났다고 알려 채팅 푸시를 바로 다시 받습니다. */
export function servLeaveChat(roomId: string) {
  return apiFetch<void>(`/api/v1/rooms/${roomId}/chat/presence`, { method: 'DELETE' });
}
