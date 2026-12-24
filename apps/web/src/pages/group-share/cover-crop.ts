/** 원본의 가운데에서 `aspect`(가로 ÷ 세로) 비율로 가장 크게 자를 영역. CSS `object-fit: cover`와 같습니다. */
export function coverCrop(naturalWidth: number, naturalHeight: number, aspect: number) {
  const width = Math.min(naturalWidth, naturalHeight * aspect);
  const height = Math.min(naturalHeight, naturalWidth / aspect);
  return { x: (naturalWidth - width) / 2, y: (naturalHeight - height) / 2, width, height };
}
