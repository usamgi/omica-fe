import { describe, expect, it } from 'vitest';

import type { ChatMessageResponse, ChatPageResponse } from './chat-types';
import { appendNewer, prependOlder, replaceFrom, withoutMember } from './merge-chat-page';

function message(
  messageId: number,
  overrides: Partial<ChatMessageResponse> = {},
): ChatMessageResponse {
  return {
    messageId,
    type: 'TEXT',
    sender: { memberId: 'yujin', nickname: '유진', profileImageUrl: null },
    mine: false,
    content: '안녕',
    photo: null,
    photoDeleted: false,
    locked: false,
    deleted: false,
    createdAt: '2026-12-17T03:00:00Z',
    ...overrides,
  };
}

function page(ids: number[], overrides: Partial<ChatPageResponse> = {}): ChatPageResponse {
  return {
    roomName: '우3기',
    memberCount: 4,
    messages: ids.map((id) => message(id)),
    days: [{ date: '2026-12-17', keyword: '하늘' }],
    lastReadMessageId: 2,
    unreadCount: 1,
    todayLocked: true,
    hasPrevious: true,
    hasNext: false,
    ...overrides,
  };
}

const idsOf = ({ messages }: ChatPageResponse) => messages.map(({ messageId }) => messageId);

describe('appendNewer', () => {
  it('새 메시지를 아래에 붙이고 이미 있는 메시지는 겹치지 않는다', () => {
    expect(idsOf(appendNewer(page([1, 2, 3]), page([3, 4])))).toEqual([1, 2, 3, 4]);
  });

  it('들어올 때의 읽은 위치를 지키고 잠금 상태는 새 값을 쓴다', () => {
    const newer = page([4], {
      lastReadMessageId: 4,
      unreadCount: 0,
      todayLocked: false,
      hasPrevious: false,
    });

    expect(appendNewer(page([1, 2, 3]), newer)).toMatchObject({
      lastReadMessageId: 2,
      unreadCount: 1,
      todayLocked: false,
      hasPrevious: true,
    });
  });
});

describe('prependOlder', () => {
  it('이전 메시지를 위에 붙이고 날짜를 겹치지 않게 합친다', () => {
    const older = page([1, 2], {
      days: [
        { date: '2026-12-16', keyword: '붕어빵' },
        { date: '2026-12-17', keyword: '하늘' },
      ],
      hasPrevious: false,
      hasNext: true,
    });

    const merged = prependOlder(page([3, 4]), older);

    expect(idsOf(merged)).toEqual([1, 2, 3, 4]);
    expect(merged.days.map(({ date }) => date)).toEqual(['2026-12-17', '2026-12-16']);
    expect(merged).toMatchObject({ hasPrevious: false, hasNext: false });
  });
});

describe('withoutMember', () => {
  it('그 사람이 보낸 메시지와 그 사람 사진에 걸린 메시지를 뺀다', () => {
    const photo = {
      photoId: 'p-1',
      roomPhotoId: 55,
      ownerId: 'sangeun',
      ownerName: '상은',
      thumbnailUrl: null,
      missionDate: '2026-12-17',
    };
    const sangeun = { memberId: 'sangeun', nickname: '상은', profileImageUrl: null };
    const messages = [
      message(1),
      message(2, { sender: sangeun }),
      message(3, { type: 'REPLY', photo }),
    ];

    expect(idsOf(withoutMember(page([], { messages }), 'sangeun'))).toEqual([1]);
  });
});

describe('replaceFrom', () => {
  it('다시 읽은 범위에서 빠진 메시지는 지우고 그 앞의 이전 대화는 남긴다', () => {
    expect(idsOf(replaceFrom(page([1, 2, 3, 4]), page([3, 5]), 3))).toEqual([1, 2, 3, 5]);
  });

  it('같은 메시지는 다시 읽은 내용으로 바꾼다', () => {
    const fresh = page([], { messages: [message(3, { deleted: true, content: null })] });

    expect(replaceFrom(page([3]), fresh, 3).messages[0].deleted).toBe(true);
  });
});
