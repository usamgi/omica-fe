/** iOS가 밀어서 돌아가기를 받는 왼쪽 가장자리 폭(pt). 넓히면 웹의 가로 끌기와 겹칩니다. */
export const SWIPE_BACK_EDGE_WIDTH = 20;

/** 이만큼 밀면 느려도 돌아갑니다. */
const SWIPE_BACK_DISTANCE = 80;

/** 짧게 튕기듯 밀어도 돌아가게 하는 최소 거리와 속도(pt/s). 거리 하한이 없으면 손가락이 살짝 떨려도 돌아갑니다. */
const SWIPE_BACK_FLICK_DISTANCE = 30;
const SWIPE_BACK_FLICK_VELOCITY = 500;

/** 손을 뗐을 때 이전 화면으로 갈 만큼 밀었는지 봅니다. iOS처럼 왼쪽으로 빠르게 되돌리며 놓으면 취소합니다. */
export function isSwipeBack(translationX: number, velocityX: number) {
  if (velocityX <= -SWIPE_BACK_FLICK_VELOCITY) return false;
  if (translationX >= SWIPE_BACK_DISTANCE) return true;
  return translationX >= SWIPE_BACK_FLICK_DISTANCE && velocityX >= SWIPE_BACK_FLICK_VELOCITY;
}
