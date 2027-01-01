import { describe, expect, it } from 'vitest';

import type { RoomPhotoResponse } from '@/services/photos/photo-types';
import type { RoomDayPhotos } from '@/services/photos/use-room-day-photos';

import { timeAgo, toGroupPhotoData } from './group-photo-mapper';

const NOW = Date.parse('2026-12-12T12:00:00+09:00');
const member = (nickname: string, profileImageUrl: string | null = null) => ({
  memberId: `m-${nickname}`,
  nickname,
  profileImageUrl,
});

function photo(overrides: Partial<RoomPhotoResponse>): RoomPhotoResponse {
  return {
    photoId: 'p-1',
    roomPhotoId: 55,
    author: member('지우', 'https://img.test/jiu.jpg'),
    caption: '눈사람 만들었어',
    thumbnailUrl: 'https://img.test/thumb.jpg',
    originalUrl: 'https://img.test/original.jpg',
    isOpen: true,
    isMine: false,
    reactionCount: 0,
    commentCount: 1,
    uploadedAt: '2026-12-12T11:00:00+09:00',
    ...overrides,
  };
}

function day(overrides: Partial<RoomDayPhotos> = {}): RoomDayPhotos {
  return {
    room: {
      roomId: 'r-1',
      name: '대학 동기',
      myNickname: '유녕',
      emoji: '🐣',
      memberCount: 4,
      maxMembers: 10,
      isFavorite: false,
      joinedAt: '2026-12-01T00:00:00Z',
      createdAt: '2026-12-01T00:00:00Z',
    },
    photos: [photo({})],
    reactions: {
      'p-1': [
        {
          reactionId: 7,
          emoji: '🔥',
          posX: 0.3,
          posY: 0.6,
          rotation: 355,
          member: member('경섭'),
          createdAt: '2026-12-12T11:50:00+09:00',
          isMine: false,
        },
      ],
    },
    ...overrides,
  };
}

describe('timeAgo', () => {
  it('1분 안이면 방금, 1시간 안이면 분, 하루 안이면 시간, 그 뒤로는 일로 말한다', () => {
    expect(timeAgo('2026-12-12T11:59:30+09:00', NOW)).toBe('방금');
    expect(timeAgo('2026-12-12T11:40:00+09:00', NOW)).toBe('20분 전');
    expect(timeAgo('2026-12-12T09:00:00+09:00', NOW)).toBe('3시간 전');
    expect(timeAgo('2026-12-10T12:00:00+09:00', NOW)).toBe('2일 전');
  });
});

describe('toGroupPhotoData', () => {
  it('열린 사진은 원본, 한마디, 붙은 이모티콘을 쓴다', () => {
    const [shown] = toGroupPhotoData(day(), NOW, { memberId: 'm-유녕', avatarUrl: '' }).photos;

    expect(shown).toMatchObject({
      id: 'p-1',
      roomPhotoId: 55,
      authorId: 'm-지우',
      authorName: '지우',
      authorAvatarUrl: 'https://img.test/jiu.jpg',
      timeText: '1시간 전',
      url: 'https://img.test/original.jpg',
      caption: '눈사람 만들었어',
      isLocked: false,
    });
    expect(shown.stickers).toEqual([
      {
        id: '7',
        emoji: '🔥',
        author: { memberId: 'm-경섭', name: '경섭', avatarUrl: '' },
        timeText: '10분 전',
        x: 0.3,
        y: 0.6,
        isMine: false,
        rotation: 355,
      },
    ]);
  });

  it('잠긴 사진은 흐리게 그릴 썸네일을 쓰고 한마디와 이모티콘이 없다', () => {
    const locked = photo({ isOpen: false, originalUrl: null, caption: null });

    const [shown] = toGroupPhotoData(day({ photos: [locked], reactions: {} }), NOW, {
      memberId: 'm-유녕',
      avatarUrl: '',
    }).photos;

    expect(shown).toMatchObject({
      url: 'https://img.test/thumb.jpg',
      isLocked: true,
      stickers: [],
    });
    expect(shown.caption).toBeUndefined();
  });

  it('잠긴 사진은 서버가 준 이모티콘 수를 쓰고, 열린 사진은 붙은 이모티콘으로 세도록 0을 둔다', () => {
    const photos = [
      photo({ photoId: 'locked', isOpen: false, reactionCount: 6 }),
      photo({ photoId: 'open', reactionCount: 6 }),
    ];

    const [locked, open] = toGroupPhotoData(day({ photos, reactions: {} }), NOW, {
      memberId: 'm-유녕',
      avatarUrl: '',
    }).photos;

    expect(locked.hiddenStickerCount).toBe(6);
    expect(open.hiddenStickerCount).toBe(0);
  });

  it('그룹 이름과 이 그룹의 내 닉네임, 내 프로필 사진을 쓴다', () => {
    const data = toGroupPhotoData(day(), NOW, {
      memberId: 'm-유녕',
      avatarUrl: 'https://cdn.test/me.jpg',
    });

    expect(data.groupName).toBe('대학 동기');
    expect(data.me).toEqual({
      memberId: 'm-유녕',
      name: '유녕',
      avatarUrl: 'https://cdn.test/me.jpg',
    });
  });
});
