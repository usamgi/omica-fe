import { describe, expect, it } from 'vitest';

import type { NotificationResponse } from '@/services/notifications/notification-types';

import { notificationMessage } from './notification-message';

function notification(overrides: Partial<NotificationResponse>): NotificationResponse {
  return {
    notificationId: 1,
    type: 'PHOTO_UPLOADED',
    actor: { memberId: 'jisu', nickname: '지수', profileImageUrl: null },
    actorCount: 1,
    room: { roomId: 'college', name: '대학 친구들', emoji: '🐣' },
    photoId: 'p-1',
    roomPhotoId: 1,
    thumbnailUrl: 'https://cdn.example.com/p-1.jpg',
    isPhotoOpen: true,
    targetId: null,
    isRead: false,
    isAvailable: true,
    createdAt: '2026-12-11T06:00:00.000Z',
    ...overrides,
  };
}

describe('notificationMessage', () => {
  it('친구 업로드는 단어 없이 오늘의 사진을 올렸다고 적는다', () => {
    expect(notificationMessage(notification({ type: 'PHOTO_UPLOADED' }))).toBe(
      '지수님이 오늘의 사진을 올렸어요',
    );
  });

  it('반응한 사람이 여럿이면 "외 N명"으로 묶고, 한 명이면 이름만 적는다', () => {
    expect(notificationMessage(notification({ type: 'REACTION', actorCount: 4 }))).toBe(
      '지수님 외 3명이 내 사진에 반응했어요',
    );
    expect(notificationMessage(notification({ type: 'REACTION', actorCount: 1 }))).toBe(
      '지수님이 내 사진에 반응했어요',
    );
  });

  it('사진 채팅은 내용 없이 채팅을 남겼다고 적는다', () => {
    expect(notificationMessage(notification({ type: 'COMMENT', targetId: '12' }))).toBe(
      '지수님이 채팅을 남겼어요',
    );
  });

  it('새 멤버는 들어온 방 이름을 적고, 방이 없어졌으면 이름 없이 적는다', () => {
    expect(notificationMessage(notification({ type: 'ROOM_JOINED' }))).toBe(
      "지수님이 '대학 친구들' 방에 들어왔어요",
    );
    expect(notificationMessage(notification({ type: 'ROOM_JOINED', room: null }))).toBe(
      '지수님이 방에 들어왔어요',
    );
  });

  it('그룹 이름 변경은 새 이름의 받침에 맞춰 로/으로를 붙인다', () => {
    const renamed = (name: string) =>
      notificationMessage(notification({ type: 'ROOM_RENAMED', targetId: name }));

    expect(renamed('독서 모임')).toBe("지수님이 그룹 이름을 '독서 모임'으로 바꿨어요");
    expect(renamed('우3기')).toBe("지수님이 그룹 이름을 '우3기'로 바꿨어요");
    expect(renamed('하늘')).toBe("지수님이 그룹 이름을 '하늘'로 바꿨어요");
    expect(renamed('Team')).toBe("지수님이 그룹 이름을 'Team'(으)로 바꿨어요");
  });

  it('사진 삭제는 사진을 지웠다고 적는다', () => {
    expect(notificationMessage(notification({ type: 'PHOTO_DELETED', targetId: 'p-1' }))).toBe(
      '지수님이 사진을 지웠어요',
    );
  });

  it('알림을 일으킨 사람을 모르면 친구라고 적는다', () => {
    expect(notificationMessage(notification({ actor: null }))).toBe(
      '친구님이 오늘의 사진을 올렸어요',
    );
  });

  it('모르는 종류면 null이다', () => {
    expect(notificationMessage(notification({ type: 'MISSION_ARRIVED' }))).toBeNull();
  });
});
