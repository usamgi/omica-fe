import { describe, expect, it } from 'vitest';

import { buildInviteMessage, buildInviteText, formatCreatedDate } from './invite';

describe('buildInviteMessage', () => {
  it('초대한 사람, 그룹 이름, 초대 코드, 링크를 담는다', () => {
    const message = buildInviteMessage({
      nickname: '서현',
      groupName: '우3기',
      code: 'WN38ZO19',
      link: 'https://omica.app/i/WN38ZO19',
    });

    expect(message).toBe(
      "서현님이 '우3기' 그룹에 초대했어요.\n오미카에서 함께 오늘의 미션을 찍어봐요!📸\n초대 코드: WN38ZO19\nhttps://omica.app/i/WN38ZO19",
    );
  });
});

describe('buildInviteText', () => {
  it('링크 없이 초대한 사람, 그룹 이름, 초대 코드만 담는다', () => {
    expect(buildInviteText({ nickname: '서현', groupName: '우3기', code: 'WN38ZO19' })).toBe(
      "서현님이 '우3기' 그룹에 초대했어요.\n오미카에서 함께 오늘의 미션을 찍어봐요!📸\n초대 코드: WN38ZO19",
    );
  });
});

describe('formatCreatedDate', () => {
  it('월과 일을 두 자리로 맞춘다', () => {
    expect(formatCreatedDate(new Date(2026, 0, 5))).toBe('개설일: 2026.01.05');
  });

  it('두 자리 월과 일은 그대로 쓴다', () => {
    expect(formatCreatedDate(new Date(2026, 10, 24))).toBe('개설일: 2026.11.24');
  });
});
