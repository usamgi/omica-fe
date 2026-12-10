/** 한 번에 보이는 점의 최대 개수. 페이지가 더 많으면 5개 창이 지금 페이지를 따라 옮겨 갑니다. */
export const MAX_VISIBLE_DOTS = 5;

/** `current`: 지금 페이지(막대), `normal`: 보통 점, `small`: 그쪽에 페이지가 더 있다는 작은 끝 점 */
export type PageDot = 'current' | 'normal' | 'small';

interface PageDots {
  /** 창의 첫 칸이 몇 번째 페이지인지. 0부터 셉니다. */
  start: number;
  /** 창의 칸마다 그릴 점 */
  dots: PageDot[];
}

/**
 * 페이지 수와 지금 페이지로 보이는 점을 정합니다.
 *
 * @remarks
 * 5개 이하면 모두 보입니다. 6개 이상이면 막대가 가운데 칸에 오도록 창을 옮기되, 처음과 끝에서는 창이 멈추고 막대가 움직입니다.
 * 창 밖에 페이지가 남은 쪽의 끝 점은 작은 점이 됩니다.
 * @param current 지금 페이지. 0부터 셉니다.
 */
export function getPageDots(count: number, current: number): PageDots {
  if (count <= MAX_VISIBLE_DOTS) {
    return {
      start: 0,
      dots: Array.from({ length: count }, (_, page) => (page === current ? 'current' : 'normal')),
    };
  }

  const start = Math.min(Math.max(current - 2, 0), count - MAX_VISIBLE_DOTS);
  const lastSlot = MAX_VISIBLE_DOTS - 1;
  const dots = Array.from({ length: MAX_VISIBLE_DOTS }, (_, slot): PageDot => {
    if (start + slot === current) return 'current';
    if (slot === 0 && start > 0) return 'small';
    if (slot === lastSlot && start + MAX_VISIBLE_DOTS < count) return 'small';
    return 'normal';
  });
  return { start, dots };
}
