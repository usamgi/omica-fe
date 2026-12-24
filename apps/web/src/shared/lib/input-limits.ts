/** 닉네임 최대 글자 수. 서버도 같은 값으로 막아 바꿀 때는 백엔드와 함께 바꿉니다. */
export const MAX_NICKNAME_LENGTH = 8;

/** 그룹 이름 최대 글자 수. 서버도 같은 값으로 막아 바꿀 때는 백엔드와 함께 바꿉니다. */
export const MAX_GROUP_NAME_LENGTH = 8;

/** 사진 한마디 최대 글자 수. 서버도 같은 값으로 막아 바꿀 때는 백엔드와 함께 바꿉니다. */
export const MAX_CAPTION_LENGTH = 21;

/** 댓글 최대 글자 수. 서버도 같은 값으로 막아 바꿀 때는 백엔드와 함께 바꿉니다. */
export const MAX_COMMENT_LENGTH = 500;

/** 채팅 메시지 최대 글자 수. 서버도 같은 값으로 막아 바꿀 때는 백엔드와 함께 바꿉니다. */
export const MAX_CHAT_MESSAGE_LENGTH = 500;

/**
 * @description 입력 칸 아래의 글자 수 안내. 예: `빈칸 포함 8자까지 쓸 수 있어요`
 *
 * @remarks
 * 글자는 빈칸을 포함해 눈에 보이는 단위로 셉니다. 입력을 자를 때도 같은 방식인 `limitCharacters`를 씁니다.
 * @public
 */
export function lengthLimitHint(maxLength: number) {
  return `빈칸 포함 ${maxLength}자까지 쓸 수 있어요`;
}
