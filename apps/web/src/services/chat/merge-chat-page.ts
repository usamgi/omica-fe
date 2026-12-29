import type { ChatDayResponse, ChatMessageResponse, ChatPageResponse } from './chat-types';

function mergeDays(current: ChatDayResponse[], added: ChatDayResponse[]) {
  const known = new Set(current.map(({ date }) => date));
  return [...current, ...added.filter(({ date }) => !known.has(date))];
}

function withoutKnown(added: ChatMessageResponse[], current: ChatMessageResponse[]) {
  const known = new Set(current.map(({ messageId }) => messageId));
  return added.filter(({ messageId }) => !known.has(messageId));
}

/**
 * @description 지금까지 읽은 대화 아래에 새 메시지를 붙입니다.
 *
 * @remarks 읽은 위치와 안 읽은 수는 들어올 때 값을 지킵니다. 바꾸면 보고 있는 "여기까지 읽었어요" 선이 움직입니다.
 * @public
 */
export function appendNewer(current: ChatPageResponse, newer: ChatPageResponse): ChatPageResponse {
  return {
    ...newer,
    messages: [...current.messages, ...withoutKnown(newer.messages, current.messages)],
    days: mergeDays(current.days, newer.days),
    lastReadMessageId: current.lastReadMessageId,
    unreadCount: current.unreadCount,
    hasPrevious: current.hasPrevious,
  };
}

/**
 * @description 지금까지 읽은 대화 위에 이전 메시지를 붙입니다.
 * @public
 */
export function prependOlder(current: ChatPageResponse, older: ChatPageResponse): ChatPageResponse {
  return {
    ...current,
    messages: [...withoutKnown(older.messages, current.messages), ...current.messages],
    days: mergeDays(current.days, older.days),
    hasPrevious: older.hasPrevious,
  };
}

/**
 * @description 되살린 대화를 `firstId`부터 다시 읽은 내용으로 바꿉니다. 그 앞에 붙은 이전 대화는 남깁니다.
 * @remarks 읽은 위치와 안 읽은 수는 `appendNewer`처럼 지킵니다.
 * @public
 */
export function replaceFrom(
  current: ChatPageResponse,
  fresh: ChatPageResponse,
  firstId: number,
): ChatPageResponse {
  const older = current.messages.filter(({ messageId }) => messageId < firstId);
  return appendNewer({ ...current, messages: older }, fresh);
}

/**
 * @description 차단한 사람이 보냈거나 그 사람 사진에 걸린 메시지를 뺍니다. 서버가 빼는 범위와 같습니다.
 * @public
 */
export function withoutMember(page: ChatPageResponse, memberId: string): ChatPageResponse {
  return {
    ...page,
    messages: page.messages.filter(
      ({ sender, photo }) => sender?.memberId !== memberId && photo?.ownerId !== memberId,
    ),
  };
}
