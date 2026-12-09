/** 닉네임 최대 글자 수. 빈칸도 한 글자로 셉니다. */
export const MAX_NICKNAME_LENGTH = 8;

/** 닉네임의 글자 수. 이모지처럼 두 코드 단위로 된 글자도 한 글자로 셉니다. */
export function countNickname(value: string) {
  return Array.from(value).length;
}

/** 최대 글자 수까지 다 찼는지. 다 차면 글자 수를 강조합니다. */
export function isNicknameFull(value: string) {
  return countNickname(value) === MAX_NICKNAME_LENGTH;
}

/** 최대 글자 수를 넘는 뒷부분을 버립니다. 붙여넣은 글도 앞 8자만 남습니다. */
export function limitNickname(value: string) {
  return Array.from(value).slice(0, MAX_NICKNAME_LENGTH).join('');
}

/** 비었거나 빈칸뿐이면, 또는 지금 닉네임과 같으면 저장할 수 없습니다. */
export function canSaveNickname(value: string, current: string) {
  return value.trim() !== '' && value !== current;
}
