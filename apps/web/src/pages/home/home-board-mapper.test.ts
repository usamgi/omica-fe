import { describe, expect, it } from 'vitest';

import type { HomeBoardResponse } from '@/services/home/home-types';

import { toHomeBoard, toTodayMission } from './home-board-mapper';

const response: HomeBoardResponse = {
  word: '컵',
  friendCount: 3,
  myPhoto: { photoId: 'p-me', thumbnailUrl: 'https://img.test/me.jpg' },
  friendPhotos: [
    {
      photoId: 'p-1',
      memberId: 'm-1',
      authorName: '지우',
      thumbnailUrl: 'https://img.test/1.jpg',
      isOpen: true,
      uploadedAt: '2026-12-11T09:00:00+09:00',
      previews: [],
    },
    {
      photoId: 'p-2',
      memberId: 'm-2',
      authorName: '경섭',
      thumbnailUrl: 'https://img.test/2.jpg',
      isOpen: false,
      uploadedAt: '2026-12-11T08:00:00+09:00',
      previews: [],
    },
  ],
};

describe('toHomeBoard', () => {
  it('내 사진은 이름표 "나"로 늘 열고, 친구 사진은 서버 순서와 열림을 그대로 둔다', () => {
    expect(toHomeBoard(response)).toEqual({
      myPhoto: {
        id: 'p-me',
        authorName: '나',
        photoUrl: 'https://img.test/me.jpg',
        isOpen: true,
        reactions: [],
      },
      friendPhotos: [
        {
          id: 'p-1',
          authorName: '지우',
          photoUrl: 'https://img.test/1.jpg',
          isOpen: true,
          reactions: [],
        },
        {
          id: 'p-2',
          authorName: '경섭',
          photoUrl: 'https://img.test/2.jpg',
          isOpen: false,
          reactions: [],
        },
      ],
      friendCount: 3,
    });
  });

  it('오늘 아직 안 올렸으면 내 사진이 null이고, 친구가 없으면 빈 목록이다', () => {
    expect(toHomeBoard({ word: '컵', friendCount: 0, myPhoto: null, friendPhotos: [] })).toEqual({
      myPhoto: null,
      friendPhotos: [],
      friendCount: 0,
    });
  });
});

describe('toHomeBoard 반응', () => {
  it('이모지와 댓글을 반응으로 바꾸고, 짝이 맞지 않는 항목은 뺀다', () => {
    const withPreviews = {
      ...response,
      friendPhotos: [
        {
          ...response.friendPhotos[0],
          previews: [
            { type: 'REACTION', emoji: '😍', text: null, roomId: 'r-1' },
            { type: 'COMMENT', emoji: null, text: '뭐야?!?!', roomId: 'r-1' },
            { type: 'REACTION', emoji: null, text: null, roomId: 'r-1' },
          ],
        },
      ],
    } satisfies HomeBoardResponse;

    expect(toHomeBoard(withPreviews).friendPhotos[0].reactions).toEqual([
      { kind: 'emoji', emoji: '😍', groupId: 'r-1' },
      { kind: 'comment', text: '뭐야?!?!', groupId: 'r-1' },
    ]);
  });
});

describe('toHomeBoard 내 사진 반응', () => {
  it('내 사진에 달린 반응도 반응으로 바꾼다', () => {
    const withMyPreviews = {
      ...response,
      myPhoto: {
        photoId: 'p-me',
        thumbnailUrl: 'https://img.test/me.jpg',
        previews: [{ type: 'REACTION', emoji: '🔥', text: null, roomId: 'r-1' }],
      },
    } satisfies HomeBoardResponse;

    expect(toHomeBoard(withMyPreviews).myPhoto?.reactions).toEqual([
      { kind: 'emoji', emoji: '🔥', groupId: 'r-1' },
    ]);
  });
});

describe('toHomeBoard 반응 필드가 없을 때', () => {
  it('previews가 빠져 와도 실패하지 않고 반응이 없는 것으로 본다', () => {
    const withoutPreviews = { ...response.friendPhotos[0], previews: undefined };

    const board = toHomeBoard({ ...response, friendPhotos: [withoutPreviews] });

    expect(board.friendPhotos[0].reactions).toEqual([]);
  });
});

describe('toTodayMission', () => {
  it('오늘의 단어를 꺼낸다', () => {
    expect(toTodayMission(response)).toEqual({ word: '컵' });
  });

  it('오늘 미션이 없으면 null이다', () => {
    expect(toTodayMission({ ...response, word: null })).toBeNull();
  });
});
