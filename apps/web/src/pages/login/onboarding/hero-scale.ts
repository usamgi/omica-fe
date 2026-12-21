/** 시안의 히어로 높이(px). 히어로 안의 좌표는 모두 이 크기를 기준으로 그렸다 */
export const HERO_HEIGHT = 380;

/** 이보다 작게는 줄이지 않는다. 사진과 글자가 알아볼 수 없을 만큼 작아지지 않게 한다 */
export const MIN_HERO_SCALE = 0.5;

/**
 * 슬라이드 영역에 다 들어가도록 히어로를 줄일 비율. 넉넉하면 1(시안 크기)이다.
 *
 * @param available 슬라이드 영역의 높이
 * @param rest 히어로를 뺀 나머지(제목, 설명, 페이지 점과 그 사이 간격)의 높이
 */
export function fitHeroScale(available: number, rest: number) {
  const scale = (available - rest) / HERO_HEIGHT;
  return Math.min(1, Math.max(MIN_HERO_SCALE, scale));
}
