/**
 * 화면 가운데가 몇 번째 키워드에 있는지를 소수로 돌려줍니다. 1.5면 1번과 2번의 한가운데입니다.
 *
 * @param centers 왼쪽부터 놓인 키워드들의 가운데 좌표
 */
export function findFocusPosition(centers: number[], viewCenter: number): number {
  const left = Math.max(centers.filter((center) => center <= viewCenter).length - 1, 0);
  const right = left + 1;
  if (right >= centers.length) return left;

  const progress = (viewCenter - centers[left]) / (centers[right] - centers[left]);
  return left + Math.max(progress, 0);
}

/** 가운데에 있으면 1, 옆 키워드 자리까지 멀어지면 0 */
export function getFocusRatio(index: number, position: number): number {
  return Math.max(0, 1 - Math.abs(index - position));
}

/**
 * 커진 키워드가 옆을 덮지 않게 각 키워드를 옮길 거리입니다. 화면 가운데에 있는 지점은 움직이지 않습니다.
 *
 * @param growths 키워드마다 작을 때보다 늘어난 폭
 */
export function getShifts(growths: number[], position: number): number[] {
  let before = 0;
  const pushed = growths.map((growth) => {
    const center = before + growth / 2;
    before += growth;
    return center;
  });

  const left = Math.floor(position);
  const right = Math.min(left + 1, growths.length - 1);
  const anchor = pushed[left] + (pushed[right] - pushed[left]) * (position - left);
  return pushed.map((center) => center - anchor);
}
