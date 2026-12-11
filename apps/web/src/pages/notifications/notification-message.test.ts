import { describe, expect, it } from 'vitest';

import { notificationMessage } from './notification-message';

const BASE = {
  id: '1',
  actorName: '지수',
  actorAvatarUrl: '',
  groupName: '대학 친구들',
  groupId: 'college',
  createdAt: '2026-12-11T06:00:00.000Z',
  isRead: false,
};

describe('notificationMessage', () => {
  it('업로드는 단어의 받침에 맞춰 을/를을 붙인다', () => {
    expect(
      notificationMessage({
        ...BASE,
        kind: 'upload',
        word: '하늘',
        photoUrl: '',
        photoDate: '2026-11-26',
        photoId: 'p1',
      }),
    ).toBe("지수님이 '하늘'을 올렸어요");
    expect(
      notificationMessage({
        ...BASE,
        kind: 'upload',
        word: '바다',
        photoUrl: '',
        photoDate: '2026-11-26',
        photoId: 'p1',
      }),
    ).toBe("지수님이 '바다'를 올렸어요");
  });

  it('여러 명의 반응은 "외 N명"으로 묶는다', () => {
    expect(
      notificationMessage({
        ...BASE,
        actorName: '민지',
        kind: 'reaction',
        othersCount: 3,
        photoUrl: '',
        photoDate: '2026-11-26',
        photoId: 'p1',
      }),
    ).toBe('민지님 외 3명이 내 사진에 반응했어요');
  });

  it('혼자 반응했으면 "외 N명"을 붙이지 않는다', () => {
    expect(
      notificationMessage({
        ...BASE,
        actorName: '민지',
        kind: 'reaction',
        othersCount: 0,
        photoUrl: '',
        photoDate: '2026-11-26',
        photoId: 'p1',
      }),
    ).toBe('민지님이 내 사진에 반응했어요');
  });

  it('댓글은 내용을 따옴표에 넣는다', () => {
    expect(
      notificationMessage({
        ...BASE,
        kind: 'comment',
        comment: '같은 하늘인데 완전 달라',
        photoUrl: '',
        photoDate: '2026-11-26',
        photoId: 'p1',
      }),
    ).toBe('지수님이 “같은 하늘인데 완전 달라” 댓글을 남겼어요');
  });

  it('새 멤버는 방 이름을 적는다', () => {
    expect(notificationMessage({ ...BASE, actorName: '하람', kind: 'join' })).toBe(
      "하람님이 '대학 친구들' 방에 들어왔어요",
    );
  });
});
