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
 * @description 친구가 새 사진을 올렸을 때 홈에 띄우는 토스트 문구
 *
 * @remarks
 * 단어의 받침에 따라 "하늘을", "바다를"처럼 조사를 고릅니다. 한글로 끝나지 않으면 "을(를)"을 붙입니다. 내가 아직 찍기 전이면 "찍으면 볼 수 있어요"를 덧붙입니다.
 * @internal
 */
export function arrivalMessage(authorName: string, word: string, isBeforeShoot: boolean) {
  const message = `${authorName}님이 방금 ${word}${objectParticle(word)} 올렸어요`;

  return isBeforeShoot ? `${message} · 찍으면 볼 수 있어요` : message;
}
