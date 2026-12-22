import { describe, expect, it } from 'vitest';

import type { RoomPhotoResponse } from '@/services/photos/photo-types';
import type { RoomMemberResponse, RoomMissionResponse } from '@/services/rooms/rooms-types';

import {
  buildDaySlots,
  buildSlots,
  describeTab,
  describeWord,
  formatMissionDate,
  type MissionDay,
} from './mission-day';

const MEMBERS = [
  { id: 'sangeun', name: '상은' },
  { id: 'yujin', name: '유진' },
  { id: 'jiu', name: '지우' },
];

function makeDay(posts: MissionDay['posts']): MissionDay {
  return { date: '2026-11-25', word: '붕어빵', posts };
}

function makeMission(overrides: Partial<RoomMissionResponse> = {}): RoomMissionResponse {
  return {
    dailyMissionId: 1,
    missionDate: '2026-11-25',
    word: '붕어빵',
    participantCount: 1,
    isToday: false,
    uploadedByMe: false,
    ...overrides,
  };
}

describe('formatMissionDate', () => {
  it('연도를 빼고 월.일로 쓴다', () => {
    expect(formatMissionDate('2026-01-05')).toBe('01.05');
  });
});

describe('describeTab', () => {
  it('오늘이면 날짜 대신 오늘이라고 쓴다', () => {
    expect(describeTab(makeMission({ isToday: true }))).toBe('오늘 · 1명');
  });

  it('지난 날은 월/일로 쓴다', () => {
    expect(describeTab(makeMission({ participantCount: 0 }))).toBe('11/25 · 0명');
  });
});

describe('describeWord', () => {
  it('날짜와 참여 인원을 쓴다', () => {
    expect(describeWord(makeMission({ participantCount: 2 }))).toBe('11. 25 미션 · 2명 참여');
  });
});

function makePhoto(
  photoId: string,
  author: { memberId: string; nickname: string },
  overrides: Partial<RoomPhotoResponse> = {},
): RoomPhotoResponse {
  return {
    photoId,
    author: { ...author, profileImageUrl: null },
    caption: null,
    thumbnailUrl: `${photoId}.jpg`,
    originalUrl: null,
    isOpen: true,
    isMine: false,
    commentCount: 0,
    uploadedAt: '2026-11-25T03:00:00Z',
    ...overrides,
  };
}

function makeMember(memberId: string, nickname: string, isMe = false): RoomMemberResponse {
  return {
    memberId,
    nickname,
    profileImageUrl: null,
    uploadedToday: false,
    uploadedAt: null,
    joinedAt: '2026-11-01T00:00:00Z',
    isMe,
  };
}

const ROOM_MEMBERS = [
  makeMember('me', '셀린', true),
  makeMember('sangeun', '상은'),
  makeMember('yujin', '유진'),
];
const ME = { memberId: 'me', nickname: '셀린' };
const SANGEUN = { memberId: 'sangeun', nickname: '상은' };

describe('buildDaySlots', () => {
  it('오늘 내가 안 찍었으면 촬영하기 칸이 맨 앞이고, 서버가 닫은 친구 사진은 가려지고, 안 올린 친구가 뒤에 온다', () => {
    const photos = [makePhoto('p-1', SANGEUN, { isOpen: false })];

    expect(buildDaySlots({ photos, members: ROOM_MEMBERS, isToday: true })).toEqual([
      { kind: 'shoot' },
      { kind: 'photo', id: 'p-1', name: '상은', photo: 'p-1.jpg', isLocked: true },
      { kind: 'waiting', id: 'yujin', name: '유진' },
    ]);
  });

  it('오늘 내가 올렸으면 내 사진이 맨 앞이고, 칸 id는 사진 id다', () => {
    const photos = [makePhoto('p-1', SANGEUN), makePhoto('p-2', ME, { isMine: true })];

    expect(buildDaySlots({ photos, members: ROOM_MEMBERS, isToday: true })).toEqual([
      { kind: 'photo', id: 'p-2', name: '나', photo: 'p-2.jpg', isLocked: false },
      { kind: 'photo', id: 'p-1', name: '상은', photo: 'p-1.jpg', isLocked: false },
      { kind: 'waiting', id: 'yujin', name: '유진' },
    ]);
  });

  it('지난 날은 올린 사람의 사진만 둔다', () => {
    const photos = [makePhoto('p-1', SANGEUN, { isOpen: false })];

    expect(buildDaySlots({ photos, members: ROOM_MEMBERS, isToday: false })).toEqual([
      { kind: 'photo', id: 'p-1', name: '상은', photo: 'p-1.jpg', isLocked: true },
    ]);
  });

  it('지난 날 아무도 안 올렸으면 칸이 없다', () => {
    expect(buildDaySlots({ photos: [], members: ROOM_MEMBERS, isToday: false })).toEqual([]);
  });
});

describe('buildSlots', () => {
  it('오늘 내가 안 찍었으면 촬영하기 칸이 맨 앞이고 친구 사진은 가려진다', () => {
    const day = makeDay([{ memberId: 'sangeun', photo: 's.jpg' }]);

    expect(buildSlots(day, MEMBERS, 'me', true)).toEqual([
      { kind: 'shoot' },
      { kind: 'photo', id: 'sangeun', name: '상은', photo: 's.jpg', isLocked: true },
      { kind: 'waiting', id: 'yujin', name: '유진' },
      { kind: 'waiting', id: 'jiu', name: '지우' },
    ]);
  });

  it('오늘 내가 올렸으면 내 사진이 맨 앞이고 친구 사진이 열린다', () => {
    const day = makeDay([
      { memberId: 'yujin', photo: 'y.jpg' },
      { memberId: 'me', photo: 'm.jpg' },
    ]);

    expect(buildSlots(day, MEMBERS, 'me', true)).toEqual([
      { kind: 'photo', id: 'me', name: '나', photo: 'm.jpg', isLocked: false },
      { kind: 'photo', id: 'yujin', name: '유진', photo: 'y.jpg', isLocked: false },
      { kind: 'waiting', id: 'sangeun', name: '상은' },
      { kind: 'waiting', id: 'jiu', name: '지우' },
    ]);
  });

  it('지난 날은 올린 사람만 두고, 내가 안 올렸으면 가린다', () => {
    const day = makeDay([{ memberId: 'jiu', photo: 'j.jpg' }]);

    expect(buildSlots(day, MEMBERS, 'me', false)).toEqual([
      { kind: 'photo', id: 'jiu', name: '지우', photo: 'j.jpg', isLocked: true },
    ]);
  });

  it('지난 날 아무도 안 올렸으면 칸이 없다', () => {
    expect(buildSlots(makeDay([]), MEMBERS, 'me', false)).toEqual([]);
  });
});
