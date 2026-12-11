const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
/** 한글 음절은 받침 경우의 수 28개씩 묶여 있어, 28로 나눈 나머지가 0이면 받침이 없습니다. */
const FINAL_CONSONANT_COUNT = 28;

/**
 * 단어 뒤에 붙일 목적격 조사. 받침이 있으면 "을", 없으면 "를"입니다.
 *
 * @remarks
 * 한글로 끝나지 않으면 "을(를)"입니다.
 */
export function objectParticle(word: string) {
  const code = word.charCodeAt(word.length - 1);
  const isHangul = code >= HANGUL_START && code <= HANGUL_END;
  if (!isHangul) return '을(를)';

  return (code - HANGUL_START) % FINAL_CONSONANT_COUNT === 0 ? '를' : '을';
}
