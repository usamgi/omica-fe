import { describe, expect, it } from 'vitest';

import { countBlockedUsers, toBlockedUsers } from './blocked-user-mapper';

const MINJI = {
  memberId: 'm-1',
  nickname: '민지',
  profileImageUrl: 'https://cdn.example/minji.jpg',
  blockedAt: '2026-12-19T10:00:00+09:00',
};
const SEOJUN = {
  memberId: 'm-2',
  nickname: '서준',
  profileImageUrl: null,
  blockedAt: '2026-12-18T10:00:00+09:00',
};

describe('toBlockedUsers', () => {
  it('서버 순서를 지키고 회원 id, 닉네임, 프로필 사진을 옮긴다', () => {
    expect(toBlockedUsers([MINJI, SEOJUN])).toEqual([
      { id: 'm-1', nickname: '민지', avatarUrl: 'https://cdn.example/minji.jpg' },
      { id: 'm-2', nickname: '서준', avatarUrl: null },
    ]);
  });

  it('차단한 사람이 없으면 빈 목록이다', () => {
    expect(toBlockedUsers([])).toEqual([]);
  });
});

describe('countBlockedUsers', () => {
  it('차단한 사람 수를 센다', () => {
    expect(countBlockedUsers([MINJI, SEOJUN])).toBe(2);
    expect(countBlockedUsers([])).toBe(0);
  });
});
