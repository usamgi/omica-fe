import { describe, expect, it } from 'vitest';

import type { RoomPhotoResponse } from '@/services/photos/photo-types';

import {
  formatOurDate,
  formatWeekdayDate,
  nameChipSide,
  toSharePhotos,
  windowDoodle,
} from './share-card';

function photo(photoId: string, overrides: Partial<RoomPhotoResponse> = {}): RoomPhotoResponse {
  return {
    photoId,
    roomPhotoId: 1,
    author: { memberId: photoId, nickname: `${photoId} 친구`, profileImageUrl: null },
    caption: null,
    thumbnailUrl: `https://cdn.example.com/${photoId}-thumb.jpg`,
    originalUrl: `https://cdn.example.com/${photoId}.jpg`,
    isOpen: true,
    isMine: false,
    reactionCount: 0,
    commentCount: 0,
    uploadedAt: '2026-11-26T03:00:00Z',
    ...overrides,
  };
}

describe('toSharePhotos', () => {
  it('내 사진을 맨 앞에 두고 친구 사진은 받은 순서를 지킨다', () => {
    const photos = toSharePhotos([photo('a'), photo('b'), photo('me', { isMine: true })]);

    expect(photos.map(({ name }) => name)).toEqual(['나', 'a 친구', 'b 친구']);
  });

  it('원본 주소를 쓰고, 원본이 없으면 썸네일을 쓴다', () => {
    const photos = toSharePhotos([photo('a'), photo('b', { originalUrl: null })]);

    expect(photos.map(({ url }) => url)).toEqual([
      'https://cdn.example.com/a.jpg',
      'https://cdn.example.com/b-thumb.jpg',
    ]);
  });

  it('가려진 사진은 넣지 않는다', () => {
    expect(toSharePhotos([photo('a', { isOpen: false })])).toEqual([]);
  });
});

describe('formatOurDate', () => {
  it('앞의 0을 떼고 우리들의 월 일 꼴로 바꾼다', () => {
    expect(formatOurDate('2026-11-26')).toBe('우리들의 11월 26일');
    expect(formatOurDate('2026-01-05')).toBe('우리들의 1월 5일');
  });
});

describe('formatWeekdayDate', () => {
  it('연.월.일 (요일) 꼴로 바꾼다', () => {
    expect(formatWeekdayDate('2026-11-26')).toBe('2026.11.26 (목)');
    expect(formatWeekdayDate('2026-01-04')).toBe('2026.01.04 (일)');
  });
});

describe('nameChipSide', () => {
  it('왼쪽 줄 사진은 왼쪽, 오른쪽 줄 사진은 오른쪽이다', () => {
    expect([0, 1, 2, 3].map(nameChipSide)).toEqual(['left', 'right', 'left', 'right']);
  });
});

describe('windowDoodle', () => {
  it('첫 사진은 하트, 마지막 사진은 스마일, 나머지는 없다', () => {
    expect([0, 1, 2].map((index) => windowDoodle(index, 3))).toEqual(['heart', null, 'smile']);
  });

  it('한 장뿐이면 하트만 있다', () => {
    expect(windowDoodle(0, 1)).toBe('heart');
  });
});
