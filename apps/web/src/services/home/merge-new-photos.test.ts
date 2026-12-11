import { describe, expect, it } from 'vitest';

import type { FriendPhotoResponse, HomeBoardResponse } from './home-types';
import { latestUploadedAt, mergeNewFriendPhotos } from './merge-new-photos';

function friend(photoId: string, memberId: string, uploadedAt: string): FriendPhotoResponse {
  return {
    photoId,
    memberId,
    roomId: 'r-1',
    authorName: memberId,
    thumbnailUrl: `https://img.test/${photoId}.jpg`,
    isOpen: true,
    uploadedAt,
    previews: [],
  };
}

function board(friendPhotos: FriendPhotoResponse[], extra: Partial<HomeBoardResponse> = {}) {
  return {
    missionDate: '2026-12-11',
    word: '컵',
    friendCount: 2,
    myPhoto: null,
    friendPhotos,
    ...extra,
  };
}

describe('mergeNewFriendPhotos', () => {
  it('새 사진을 앞에 넣는다', () => {
    const current = board([friend('old', 'a', '2026-12-11T08:00:00+09:00')]);
    const newer = board([friend('new', 'b', '2026-12-11T09:00:00+09:00')]);

    const merged = mergeNewFriendPhotos(current, newer);

    expect(merged.friendPhotos.map(({ photoId }) => photoId)).toEqual(['new', 'old']);
  });

  it('같은 친구가 다시 올리면 옛 칸을 뺀다', () => {
    const current = board([
      friend('a-old', 'a', '2026-12-11T08:00:00+09:00'),
      friend('b-old', 'b', '2026-12-11T07:00:00+09:00'),
    ]);
    const newer = board([friend('a-new', 'a', '2026-12-11T09:00:00+09:00')]);

    const merged = mergeNewFriendPhotos(current, newer);

    expect(merged.friendPhotos.map(({ photoId }) => photoId)).toEqual(['a-new', 'b-old']);
  });

  it('60장을 넘으면 가장 오래된 사진이 빠진다', () => {
    const current = board(
      Array.from({ length: 60 }, (_, index) =>
        friend(`old-${index}`, `m-${index}`, '2026-12-11T08:00:00+09:00'),
      ),
    );
    const newer = board([friend('new', 'new-member', '2026-12-11T09:00:00+09:00')]);

    const merged = mergeNewFriendPhotos(current, newer);

    expect(merged.friendPhotos).toHaveLength(60);
    expect(merged.friendPhotos[0].photoId).toBe('new');
    expect(merged.friendPhotos.at(-1)?.photoId).toBe('old-58');
  });

  it('단어, 내 사진, 친구 수는 새 응답 것을 쓴다', () => {
    const current = board([], { friendCount: 1 });
    const myPhoto = { photoId: 'me', thumbnailUrl: 'https://img.test/me.jpg', rooms: [] };
    const newer = board([], { friendCount: 3, myPhoto });

    expect(mergeNewFriendPhotos(current, newer)).toMatchObject({ friendCount: 3, myPhoto });
  });
});

describe('latestUploadedAt', () => {
  it('친구 사진 중 가장 늦게 올라온 시각을 고른다', () => {
    const latest = latestUploadedAt(
      board([
        friend('a', 'a', '2026-12-11T08:00:00+09:00'),
        friend('b', 'b', '2026-12-11T00:30:00Z'),
        friend('c', 'c', '2026-12-11T07:00:00+09:00'),
      ]),
    );

    expect(latest).toBe('2026-12-11T00:30:00Z');
  });

  it('친구 사진이 없으면 null이다', () => {
    expect(latestUploadedAt(board([]))).toBeNull();
  });
});
