import { CLOVER_PATH, CLOVER_VIEW_BOX } from '@/pages/home/icons/CloverIcon';

/** 가려진 친구 칸에서 사진이 비치는 클로버 창의 CSS 마스크입니다. */
export const CLOVER_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${CLOVER_VIEW_BOX}'><path d='${CLOVER_PATH}'/></svg>`,
)}")`;
