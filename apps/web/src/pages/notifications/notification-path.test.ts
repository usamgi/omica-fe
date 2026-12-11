import { describe, expect, it } from 'vitest';

import { notificationPath } from './notification-path';

const BASE = {
  id: '1',
  actorName: '지수',
  actorAvatarUrl: '',
  groupName: '대학 친구들',
  groupId: 'college',
  createdAt: '2026-12-11T06:00:00.000Z',
  isRead: false,
};

const PHOTO = { photoUrl: '', photoDate: '2026-11-26', photoId: 'chaewon' };

describe('notificationPath', () => {
  it('업로드, 반응, 댓글은 그 사진의 그룹 사진 상세로 간다', () => {
    expect(notificationPath({ ...BASE, ...PHOTO, kind: 'upload', word: '하늘' })).toBe(
      '/groups/college/photos/2026-11-26/chaewon',
    );
    expect(notificationPath({ ...BASE, ...PHOTO, kind: 'reaction', othersCount: 3 })).toBe(
      '/groups/college/photos/2026-11-26/chaewon',
    );
    expect(notificationPath({ ...BASE, ...PHOTO, kind: 'comment', comment: '좋다' })).toBe(
      '/groups/college/photos/2026-11-26/chaewon',
    );
  });

  it('새 멤버 알림은 그 그룹 상세로 간다', () => {
    expect(notificationPath({ ...BASE, kind: 'join' })).toBe('/groups/college');
  });

  it('주소에 쓰일 수 없는 글자는 인코딩한다', () => {
    expect(
      notificationPath({
        ...BASE,
        groupId: 'a/b',
        ...PHOTO,
        photoId: '?x',
        kind: 'upload',
        word: '하늘',
      }),
    ).toBe('/groups/a%2Fb/photos/2026-11-26/%3Fx');
  });
});
