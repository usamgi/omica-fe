import { describe, expect, it } from 'vitest';

import { buildSlots, describeTab, describeWord, type MissionDay } from './mission-day';

const MEMBERS = [
  { id: 'sangeun', name: '상은' },
  { id: 'yujin', name: '유진' },
  { id: 'jiu', name: '지우' },
];

function makeDay(posts: MissionDay['posts']): MissionDay {
  return { date: '2026-11-25', word: '붕어빵', posts };
}

describe('describeTab', () => {
  it('오늘이면 날짜 대신 오늘이라고 쓴다', () => {
    expect(describeTab(makeDay([{ memberId: 'yujin', photo: 'y.jpg' }]), true)).toBe('오늘 · 1명');
  });

  it('지난 날은 월/일로 쓴다', () => {
    expect(describeTab(makeDay([]), false)).toBe('11/25 · 0명');
  });
});

describe('describeWord', () => {
  it('날짜와 참여 인원을 쓴다', () => {
    expect(describeWord(makeDay([{ memberId: 'yujin', photo: 'y.jpg' }]))).toBe(
      '11. 25 미션 · 1명 참여',
    );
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
