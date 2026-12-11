/** 그룹 설정의 초대 시트가 그룹 정보 API를 받기 전까지 쓰는 초대 코드와 링크입니다. */
export const INVITE_MOCK = {
  code: 'WN38ZO19',
  link: 'https://omica.app/i/WN38ZO19',
} as const;

interface InviteMessageInput {
  nickname: string;
  groupName: string;
  code: string;
  link: string;
}

/** 초대 링크를 복사할 때 클립보드에 넣는 초대 문구입니다. */
export function buildInviteMessage({ nickname, groupName, code, link }: InviteMessageInput) {
  return `${nickname}님이 '${groupName}' 그룹에 초대했어요.\n오미카에서 함께 오늘의 미션을 찍어봐요!📸\n초대 코드: ${code}\n${link}`;
}

/** 개설일을 `개설일: 2026.11.24` 모양으로 씁니다. */
export function formatCreatedDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `개설일: ${date.getFullYear()}.${month}.${day}`;
}
