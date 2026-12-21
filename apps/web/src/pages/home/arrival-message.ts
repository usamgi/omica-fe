import { objectParticle } from '@/shared/lib/object-particle';

/**
 * @description 친구가 새 사진을 올렸을 때 홈에 띄우는 토스트 문구
 *
 * @remarks
 * 단어를 작은따옴표로 감싸고, 받침에 따라 "'하늘'을", "'바다'를"처럼 조사를 고릅니다. 한글로 끝나지 않으면 "을(를)"을 붙입니다. 내가 아직 찍기 전이면 "찍으면 볼 수 있어요"를 덧붙입니다.
 * @internal
 */
export function arrivalMessage(authorName: string, word: string, isBeforeShoot: boolean) {
  const message = `${authorName}님이 방금 '${word}'${objectParticle(word)} 올렸어요`;

  return isBeforeShoot ? `${message} · 찍으면 볼 수 있어요` : message;
}
