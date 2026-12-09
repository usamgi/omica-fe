/** 글자 수. 빈칸도 한 글자로 세고, 이모지처럼 두 코드 단위로 된 글자도 한 글자로 셉니다. */
export function countCharacters(value: string) {
  return Array.from(value).length;
}

/** `max`자를 넘는 뒷부분을 버립니다. 붙여넣은 글도 앞 `max`자만 남습니다. */
export function limitCharacters(value: string, max: number) {
  return Array.from(value).slice(0, max).join('');
}
