import { objectParticle } from '@/shared/lib/object-particle';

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
