const segmenter = new Intl.Segmenter('ko', { granularity: 'grapheme' });

/** 눈에 보이는 글자 단위로 나눕니다. 여러 조각을 붙여 만든 이모지(👍🏻, 🇰🇷, 👨‍👩‍👧)도 한 글자입니다. */
function splitCharacters(value: string) {
  return Array.from(segmenter.segment(value), ({ segment }) => segment);
}

/** 글자 수. 빈칸도 한 글자로 세고, 이모지처럼 두 코드 단위로 된 글자도 한 글자로 셉니다. */
export function countCharacters(value: string) {
  return splitCharacters(value).length;
}

/** `max`자를 넘는 뒷부분을 버립니다. 붙여넣은 글도 앞 `max`자만 남습니다. */
export function limitCharacters(value: string, max: number) {
  return splitCharacters(value).slice(0, max).join('');
}
