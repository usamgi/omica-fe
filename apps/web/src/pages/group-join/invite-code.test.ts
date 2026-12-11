import { describe, expect, it } from 'vitest';

import type { InviteDetail } from '@/services/invites/invite-types';

import { getInviteBlockMessage, joinStepPath, parseInviteCode } from './invite-code';

const OPEN_INVITE: InviteDetail = {
  isValid: true,
  roomId: 'room-1',
  roomName: '우3기',
  emoji: '🐣',
  roomCreatedAt: '2026-11-24T03:00:00Z',
  memberCount: 5,
  maxMembers: 10,
  isFull: false,
  members: [],
  isJoined: false,
};

describe('parseInviteCode', () => {
  it('코드만 넣으면 앞뒤 빈칸을 뗀 코드를 돌려준다', () => {
    expect(parseInviteCode('  AB12CD34 ')).toBe('AB12CD34');
  });

  it('링크를 넣으면 주소의 마지막 칸을 코드로 본다', () => {
    expect(parseInviteCode('https://omica.app/i/AB12CD34')).toBe('AB12CD34');
    expect(parseInviteCode('https://omica.app/i/AB12CD34/?from=kakao#top')).toBe('AB12CD34');
  });

  it('빈칸만 넣으면 빈 문자열이다', () => {
    expect(parseInviteCode('   ')).toBe('');
  });
});

describe('getInviteBlockMessage', () => {
  it('들어갈 수 있는 초대면 null이다', () => {
    expect(getInviteBlockMessage(OPEN_INVITE)).toBeNull();
  });

  it('쓸 수 없는 코드, 이미 참여, 정원 초과를 차례로 알린다', () => {
    expect(getInviteBlockMessage({ ...OPEN_INVITE, isValid: false, isFull: true })).toBe(
      '유효하지 않은 초대 코드예요',
    );
    expect(getInviteBlockMessage({ ...OPEN_INVITE, isJoined: true, isFull: true })).toBe(
      '이미 참여한 그룹이에요',
    );
    expect(getInviteBlockMessage({ ...OPEN_INVITE, isFull: true })).toBe(
      '인원이 가득 찬 그룹이에요',
    );
  });
});

describe('joinStepPath', () => {
  it('코드를 주소에 실어 다음 화면 주소를 만든다', () => {
    expect(joinStepPath('confirm', 'AB 12')).toBe('/groups/join/confirm?code=AB%2012');
  });
});
