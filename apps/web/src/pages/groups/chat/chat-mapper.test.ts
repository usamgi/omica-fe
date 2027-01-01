import { describe, expect, it } from 'vitest';

import type { ChatMessageResponse, ChatPageResponse } from '@/services/chat/chat-types';

import { dayTitle, toChatRoom } from './chat-mapper';

const NOW = Date.parse('2026-12-17T10:00:00+09:00');
const YUJIN = { memberId: 'yujin', nickname: '유진', profileImageUrl: null };
const SANGEUN = { memberId: 'sangeun', nickname: '상은', profileImageUrl: null };

function message(
  messageId: number,
  overrides: Partial<ChatMessageResponse> = {},
): ChatMessageResponse {
  return {
    messageId,
    type: 'TEXT',
    sender: YUJIN,
    mine: false,
    content: '안녕',
    photo: null,
    photoDeleted: false,
    locked: false,
    deleted: false,
    createdAt: '2026-12-17T09:00:00+09:00',
    ...overrides,
  };
}

function photoOf(missionDate: string) {
  return {
    photoId: 'p-1',
    roomPhotoId: 55,
    ownerId: 'sangeun',
    ownerName: '상은',
    thumbnailUrl: 'https://cdn.example.com/p-1.jpg',
    missionDate,
  };
}

function roomOf(
  messages: ChatMessageResponse[],
  overrides: Partial<ChatPageResponse> = {},
  roomPhotoId?: number,
) {
  return toChatRoom(
    {
      roomName: '우3기',
      memberCount: 4,
      messages,
      days: [{ date: '2026-12-17', keyword: '하늘' }],
      lastReadMessageId: null,
      unreadCount: 0,
      todayLocked: false,
      hasPrevious: false,
      hasNext: false,
      ...overrides,
    },
    NOW,
    roomPhotoId,
  );
}

const messagesOf = (...args: Parameters<typeof roomOf>) =>
  roomOf(...args).days.flatMap(({ messages }) => messages);

describe('dayTitle', () => {
  it('날짜와 요일 뒤에 키워드를 붙이고, 키워드가 없으면 날짜만 쓴다', () => {
    expect(dayTitle('2026-12-16', '하늘')).toBe('12월 16일 수요일 · 하늘');
    expect(dayTitle('2026-12-16', null)).toBe('12월 16일 수요일');
  });
});

describe('toChatRoom', () => {
  it('한국 시간 자정을 기준으로 날짜를 나눈다', () => {
    const { days } = roomOf([
      message(1, { createdAt: '2026-12-16T14:59:00Z' }),
      message(2, { createdAt: '2026-12-16T15:00:00Z' }),
    ]);

    expect(days.map(({ date, title }) => [date, title])).toEqual([
      ['2026-12-16', '12월 16일 수요일'],
      ['2026-12-17', '12월 17일 목요일 · 하늘'],
    ]);
  });

  it('같은 사람이 이어 보낸 글만 프로필을 줄인다', () => {
    const messages = messagesOf([
      message(1),
      message(2),
      message(3, { sender: SANGEUN }),
      message(4, { type: 'PHOTO', sender: SANGEUN, photo: photoOf('2026-12-17') }),
      message(5, { sender: SANGEUN }),
    ]);

    expect(messages.map(({ isContinued }) => isContinued)).toEqual([
      false,
      true,
      false,
      false,
      false,
    ]);
  });

  it('나간 사람끼리는 같은 사람으로 보지 않고 알 수 없음으로 보인다', () => {
    const messages = messagesOf([message(1, { sender: null }), message(2, { sender: null })]);

    expect(messages[1]).toMatchObject({ senderName: '알 수 없음', isContinued: false });
  });

  it('안 읽은 첫 메시지에 선을 긋고 거기서 프로필을 다시 보인다', () => {
    const messages = messagesOf([message(1), message(2), message(3)], {
      lastReadMessageId: 1,
      unreadCount: 2,
    });

    expect(messages.map(({ isFirstUnread }) => isFirstUnread)).toEqual([false, true, false]);
    expect(messages[1].isContinued).toBe(false);
  });

  it('같은 사람이 같은 분에 이어 보내면 마지막에만 시간을 보인다', () => {
    const at = (time: string) => ({ createdAt: `2026-12-17T${time}+09:00` });
    const messages = messagesOf([
      message(1, at('15:12:01')),
      message(2, { ...at('15:12:40'), type: 'PHOTO', photo: photoOf('2026-12-17') }),
      message(3, at('15:12:59')),
      message(4, at('15:13:00')),
      message(5, { ...at('15:13:10'), sender: SANGEUN }),
    ]);

    expect(messages.map(({ timeText }) => timeText)).toEqual([
      null,
      null,
      '오후 3:12',
      '오후 3:13',
      '오후 3:13',
    ]);
  });

  it('읽음 선이 사이에 끼거나 나간 사람이면 같은 분이어도 시간을 따로 보인다', () => {
    const split = messagesOf([message(1), message(2)], { lastReadMessageId: 1, unreadCount: 1 });
    const left = messagesOf([message(1, { sender: null }), message(2, { sender: null })]);

    expect([...split, ...left].every(({ timeText }) => timeText === '오전 9:00')).toBe(true);
  });

  it('아직 안 읽어 온 아래쪽에 안 읽은 메시지가 있는지 가른다', () => {
    const hasUnreadNext = (overrides: Partial<ChatPageResponse>) =>
      roomOf([message(5)], overrides).hasUnreadNext;

    expect(hasUnreadNext({ hasNext: true, lastReadMessageId: 5, unreadCount: 0 })).toBe(true);
    expect(hasUnreadNext({ hasNext: true, lastReadMessageId: 9, unreadCount: 2 })).toBe(true);
    expect(hasUnreadNext({ hasNext: true, lastReadMessageId: 9, unreadCount: 0 })).toBe(false);
    expect(hasUnreadNext({ hasNext: false, lastReadMessageId: 5, unreadCount: 2 })).toBe(false);
  });

  it('처음 들어왔거나 다 읽었으면 선을 긋지 않는다', () => {
    const first = messagesOf([message(1)], { lastReadMessageId: null, unreadCount: 1 });
    const allRead = messagesOf([message(1), message(2, { mine: true })], {
      lastReadMessageId: 1,
      unreadCount: 0,
    });

    expect([...first, ...allRead].some(({ isFirstUnread }) => isFirstUnread)).toBe(false);
  });

  it('안 읽은 메시지 중간부터 읽었으면, 그 앞을 읽어 올 때까지 선을 긋지 않는다', () => {
    const unread = { lastReadMessageId: 1, unreadCount: 9 };
    const fromMiddle = messagesOf([message(8), message(9)], { ...unread, hasPrevious: true });
    const allLoaded = messagesOf([message(8), message(9)], { ...unread, hasPrevious: false });

    expect(fromMiddle.map(({ isFirstUnread }) => isFirstUnread)).toEqual([false, false]);
    expect(allLoaded.map(({ isFirstUnread }) => isFirstUnread)).toEqual([true, false]);
  });

  it('사진의 대화를 보러 왔으면 그 사진에 걸린 첫 메시지를 고르고, 없으면 비워 둔다', () => {
    const messages = [
      message(1),
      message(2, { type: 'PHOTO', photo: photoOf('2026-12-17') }),
      message(3, { type: 'REPLY', photo: photoOf('2026-12-17') }),
    ];

    expect(roomOf(messages, {}, 55).photoStartId).toBe(2);
    expect(roomOf(messages, {}, 99).photoStartId).toBeUndefined();
    expect(roomOf(messages).photoStartId).toBeUndefined();
  });

  it('잠긴 사진이 오늘 것인지, 지난 날짜인지, 들어오기 전 것인지 가른다', () => {
    const messages = messagesOf([
      message(1, { type: 'PHOTO', locked: true, photo: photoOf('2026-12-17') }),
      message(2, { type: 'PHOTO', locked: true, photo: photoOf('2026-12-16') }),
      message(3, {
        type: 'REPLY',
        locked: true,
        photo: { ...photoOf('2026-12-01'), thumbnailUrl: null },
      }),
      message(4, { type: 'PHOTO', photo: photoOf('2026-12-17') }),
    ]);

    expect(messages.map(({ lock }) => lock)).toEqual(['today', 'past', 'beforeJoined', null]);
  });

  it('지워진 메시지와 사진은 안내로 바꾸고, 지워진 사진의 답글은 글을 남긴다', () => {
    const messages = messagesOf([
      message(1, { deleted: true, content: null }),
      message(2, { type: 'PHOTO', photoDeleted: true, content: null }),
      message(3, { type: 'REPLY', photoDeleted: true, content: '귀엽다' }),
    ]);

    expect(messages.map(({ kind, text }) => [kind, text])).toEqual([
      ['notice', '삭제된 메시지예요'],
      ['notice', '삭제된 사진이에요'],
      ['reply', '귀엽다'],
    ]);
  });
});
