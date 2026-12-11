interface InviteTextInput {
  nickname: string;
  groupName: string;
  code: string;
}

interface InviteMessageInput extends InviteTextInput {
  link: string;
}

/**
 * @description 초대 코드로 웹의 초대 링크(`{웹 주소}/invite/{code}`)를 만듭니다.
 *
 * @remarks 서버의 `inviteUrl`은 서버 설정의 주소라 웹 주소와 다를 수 있어, 지금 띄운 웹 주소로 만듭니다. 링크를 열면 `InviteEntryPage`가 받습니다.
 */
export function buildInviteLink(code: string, origin = window.location.origin) {
  return `${origin}/invite/${encodeURIComponent(code)}`;
}

/** 링크를 뺀 초대 문구입니다. 카카오톡 공유는 링크를 버튼으로 붙이므로 이것만 보냅니다. */
export function buildInviteText({ nickname, groupName, code }: InviteTextInput) {
  return `${nickname}님이 '${groupName}' 그룹에 초대했어요.\n오미카에서 함께 오늘의 미션을 찍어봐요!📸\n초대 코드: ${code}`;
}

/** 초대 링크를 복사할 때 클립보드에 넣는 초대 문구입니다. */
export function buildInviteMessage({ link, ...text }: InviteMessageInput) {
  return `${buildInviteText(text)}\n${link}`;
}

/** 개설일을 `개설일: 2026.11.24` 모양으로 씁니다. */
export function formatCreatedDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `개설일: ${date.getFullYear()}.${month}.${day}`;
}
