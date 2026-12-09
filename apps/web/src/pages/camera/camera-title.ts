const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
/** 한글 음절은 받침 경우의 수 28개씩 묶여 있어, 28로 나눈 나머지가 0이면 받침이 없습니다. */
const FINAL_CONSONANT_COUNT = 28;

function objectParticle(word: string) {
  const code = word.charCodeAt(word.length - 1);
  const isHangul = code >= HANGUL_START && code <= HANGUL_END;
  if (!isHangul) return '을(를)';

  return (code - HANGUL_START) % FINAL_CONSONANT_COUNT === 0 ? '를' : '을';
}

/**
 * @description 촬영 화면 헤더의 "{단어}을/를 찍어보세요"에서 단어 뒤에 붙는 부분
 *
 * @remarks
 * 단어의 받침에 따라 "을 찍어보세요"와 "를 찍어보세요"를 고릅니다. 한글로 끝나지 않으면 "을(를)"을 붙입니다. 단어와 이 부분은 색이 달라 따로 그립니다.
 * @internal
 */
export function shootPromptSuffix(word: string) {
  return `${objectParticle(word)} 찍어보세요`;
}
