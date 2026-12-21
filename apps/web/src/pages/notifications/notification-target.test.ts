import { describe, expect, it } from 'vitest';

import type { NotificationResponse } from '@/services/notifications/notification-types';

import { groupPhotoPath, notificationTarget } from './notification-target';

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

describe('notificationTarget', () => {
  it('사진·반응·댓글 알림은 그 사진으로 간다', () => {
    for (const type of ['PHOTO_UPLOADED', 'REACTION', 'COMMENT']) {
      expect(notificationTarget(notification({ type }))).toEqual({
        kind: 'photo',
        roomId: 'college',
        photoId: 'p-1',
      });
    }
  });

  it('새 멤버와 그룹 이름 변경은 그 그룹으로 간다', () => {
    for (const type of ['ROOM_JOINED', 'ROOM_RENAMED']) {
      expect(notificationTarget(notification({ type, photoId: null }))).toEqual({
        kind: 'room',
        path: '/groups/college',
      });
    }
  });

  it('사진 삭제 알림은 삭제된 사진이라고 알린다', () => {
    expect(notificationTarget(notification({ type: 'PHOTO_DELETED', photoId: null }))).toEqual({
      kind: 'unavailable',
      message: '삭제된 사진이에요',
    });
  });

  it('그룹이 없어졌으면 없어진 방이라고 알린다', () => {
    expect(notificationTarget(notification({ room: null, isAvailable: false }))).toEqual({
      kind: 'unavailable',
      message: '없어진 방이에요',
    });
  });

  it('볼 수 없는 사진 알림은 삭제된 사진, 볼 수 없는 그룹 알림은 없어진 방이라고 알린다', () => {
    expect(notificationTarget(notification({ isAvailable: false }))).toEqual({
      kind: 'unavailable',
      message: '삭제된 사진이에요',
    });
    expect(notificationTarget(notification({ type: 'ROOM_JOINED', isAvailable: false }))).toEqual({
      kind: 'unavailable',
      message: '없어진 방이에요',
    });
  });
});

describe('groupPhotoPath', () => {
  it('주소 조각마다 인코딩한다', () => {
    expect(groupPhotoPath('a/b', '2026-11-26', 'p 1')).toBe(
      '/groups/a%2Fb/photos/2026-11-26/p%201',
    );
  });
});
