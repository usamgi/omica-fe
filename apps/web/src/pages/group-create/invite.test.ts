import { describe, expect, it } from 'vitest';

import { buildInviteLink, buildInviteMessage, buildInviteText, formatCreatedDate } from './invite';

describe('buildInviteLink', () => {
  it('웹 주소 뒤에 /invite/코드를 붙인다', () => {
    expect(buildInviteLink('AB12CD34', 'https://omica.app')).toBe(
      'https://omica.app/invite/AB12CD34',
    );
  });

  it('주소에 쓸 수 없는 글자는 인코딩한다', () => {
    expect(buildInviteLink('AB 12/34', 'https://omica.app')).toBe(
      'https://omica.app/invite/AB%2012%2F34',
    );
  });

  it('주소를 주지 않으면 지금 띄운 웹 주소로 만든다', () => {
    expect(buildInviteLink('AB12CD34')).toBe(`${window.location.origin}/invite/AB12CD34`);
  });
});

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
