/**
 * @description 움직임 줄이기 설정이 켜졌는지
 * @internal
 */
export const isMotionReduced = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
