import type { ChatMessageResponse, ChatPageResponse } from '@/services/chat/chat-types';
import { toKstDayKey } from '@/shared/lib/date';

import {
  DELETED_PHOTO_TEXT,
  type ChatDay,
  type ChatLock,
  type ChatMessage,
  type ChatMessageKind,
  type ChatRoom,
} from './chat-message';

const MINUTE_MS = 60_000;
const LEFT_MEMBER_NAME = '알 수 없음';
const DELETED_MESSAGE_TEXT = '삭제된 메시지예요';

const KINDS = { TEXT: 'text', PHOTO: 'photo', REPLY: 'reply', REACTION: 'reaction' } as const;

const timeFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
});
const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
});

/** 날짜 구분선의 글. 그날 키워드가 없으면 날짜만 씁니다. */
export function dayTitle(date: string, keyword: string | null | undefined) {
  const dateText = dateFormat.format(new Date(`${date}T00:00:00+09:00`));
  return keyword ? `${dateText} · ${keyword}` : dateText;
}

/** 지워진 사진의 답글은 글이 남아 있어 답글로 그립니다. */
function kindOf({ type, deleted, photoDeleted }: ChatMessageResponse): ChatMessageKind {
  if (deleted || (type === 'PHOTO' && photoDeleted)) return 'notice';
  return KINDS[type];
}

/** 서버는 남의 사진에 걸린 줄(사진, 댓글, 이모지)만 잠급니다. 일반 메시지는 늘 `null`입니다. 들어오기 전 사진은 표시가 따로 없고 주소만 비어 옵니다. */
function lockOf({ locked, photo }: ChatMessageResponse, today: string): ChatLock | null {
  if (!locked) return null;
  if (photo && !photo.thumbnailUrl) return 'beforeJoined';
  return photo?.missionDate === today ? 'today' : 'past';
}

function toMessage(
  message: ChatMessageResponse,
  previous: ChatMessage | undefined,
  today: string,
): ChatMessage {
  const { sender, photo } = message;
  const kind = kindOf(message);
  const notice = message.deleted ? DELETED_MESSAGE_TEXT : DELETED_PHOTO_TEXT;
  const senderId = sender?.memberId ?? null;

  return {
    id: message.messageId,
    kind,
    isMine: message.mine,
    senderId,
    senderName: sender?.nickname ?? LEFT_MEMBER_NAME,
    avatarUrl: sender?.profileImageUrl ?? null,
    text: kind === 'notice' ? notice : message.content,
    timeText: timeFormat.format(new Date(message.createdAt)),
    photo: photo && {
      id: photo.photoId,
      date: photo.missionDate,
      ownerName: photo.ownerName ?? LEFT_MEMBER_NAME,
      url: photo.thumbnailUrl,
    },
    lock: lockOf(message, today),
    isContinued:
      kind === 'text' &&
      senderId !== null &&
      previous?.kind === 'text' &&
      previous.senderId === senderId,
    isFirstUnread: false,
  };
}

function isSameMinute(a: ChatMessageResponse, b: ChatMessageResponse) {
  const [minuteA, minuteB] = [a, b].map(({ createdAt }) =>
    Math.floor(Date.parse(createdAt) / MINUTE_MS),
  );
  return minuteA === minuteB;
}

/**
 * @description 서버의 채팅 한 묶음을 날짜별 대화로 바꿉니다.
 *
 * @remarks 날짜는 한국 시간으로 나눕니다. 날짜나 읽음 선이 바뀌면 같은 사람이 이어 보내도 프로필과 시간을 다시 보입니다.
 * @param nowMs 잠긴 사진이 오늘 것인지 가를 지금 시각
 * @param roomPhotoId 이 사진의 대화를 보러 왔으면 그 사진 번호
 * @public
 */
export function toChatRoom(page: ChatPageResponse, nowMs: number, roomPhotoId?: number): ChatRoom {
  const today = toKstDayKey(nowMs);
  const keywords = new Map(page.days.map(({ date, keyword }) => [date, keyword]));
  const lastReadId = page.lastReadMessageId ?? 0;
  const firstUnreadIndex = page.messages.findIndex(({ messageId }) => messageId > lastReadId);
  // 사진의 대화부터 열면 안 읽은 메시지 중간에서 시작할 수 있다. 그 앞을 읽어 오기 전에는 첫 메시지 위에 선을 긋지 않는다
  const isBoundaryLoaded = firstUnreadIndex > 0 || !page.hasPrevious;
  const firstUnreadId =
    page.lastReadMessageId === null || page.unreadCount === 0 || !isBoundaryLoaded
      ? undefined
      : page.messages[firstUnreadIndex]?.messageId;

  const days: ChatDay[] = [];
  for (const [index, message] of page.messages.entries()) {
    const date = toKstDayKey(Date.parse(message.createdAt));
    if (days.at(-1)?.date !== date) {
      days.push({ date, title: dayTitle(date, keywords.get(date)), messages: [] });
    }
    const { messages } = days[days.length - 1];
    const isFirstUnread = message.messageId === firstUnreadId;
    const previous = isFirstUnread ? undefined : messages.at(-1);
    if (
      previous?.senderId &&
      previous.senderId === message.sender?.memberId &&
      isSameMinute(page.messages[index - 1], message)
    ) {
      previous.timeText = null;
    }
    messages.push({ ...toMessage(message, previous, today), isFirstUnread });
  }

  return {
    name: page.roomName,
    memberCount: page.memberCount,
    days,
    isTodayLocked: page.todayLocked,
    hasPrevious: page.hasPrevious,
    hasNext: page.hasNext,
    lastReadId,
    hasUnreadNext:
      page.hasNext &&
      (page.unreadCount > 0 || (page.messages.at(-1)?.messageId ?? 0) >= lastReadId),
    photoStartId:
      roomPhotoId === undefined
        ? undefined
        : page.messages.find(({ photo }) => photo?.roomPhotoId === roomPhotoId)?.messageId,
  };
}
