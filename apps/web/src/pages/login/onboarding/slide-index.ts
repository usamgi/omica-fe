/** 자동으로 넘길 다음 슬라이드. 마지막 다음은 처음으로 돌아간다 */
export function nextSlideIndex(index: number, count: number) {
  return (index + 1) % count;
}

/** 가로 스크롤 위치에서 지금 보이는 슬라이드. 스와이프 도중에는 더 많이 보이는 쪽을 고른다 */
export function slideIndexFromScroll(scrollLeft: number, slideWidth: number, count: number) {
  if (slideWidth <= 0) return 0;

  const index = Math.round(scrollLeft / slideWidth);
  return Math.min(Math.max(index, 0), count - 1);
}
