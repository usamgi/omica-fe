/** 손을 뗐을 때 이만큼(px) 이상 밀었으면 옆 사진으로 넘어갑니다. */
export const SWIPE_THRESHOLD = 60;
/** 첫 장에서 오른쪽, 마지막 장에서 왼쪽으로 당기면 손가락의 이만큼만 따라옵니다. */
export const EDGE_RESISTANCE = 0.35;

/** 손가락이 움직인 거리(`dx`)만큼 사진을 얼마나 옮길지. 더 넘길 사진이 없는 쪽으로는 덜 따라옵니다. */
export function dragOffset(dx: number, index: number, count: number) {
  const isPastEdge = (index === 0 && dx > 0) || (index === count - 1 && dx < 0);
  return isPastEdge ? dx * EDGE_RESISTANCE : dx;
}

/** 손을 뗐을 때 보여 줄 사진. 왼쪽으로 밀면 다음, 오른쪽으로 밀면 이전, 덜 밀었거나 끝이면 그대로입니다. */
export function settleIndex(dx: number, index: number, count: number) {
  if (dx <= -SWIPE_THRESHOLD && index < count - 1) return index + 1;
  if (dx >= SWIPE_THRESHOLD && index > 0) return index - 1;
  return index;
}
