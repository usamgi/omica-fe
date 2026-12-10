/** 키보드가 올라왔을 때 사진 아래변과 키보드 사이 간격입니다. 명세 C-2의 값입니다. */
export const KEYBOARD_GAP = 32;

/** 키보드를 고려하지 않았을 때 사진이 놓이는 세로 자리입니다. 화면 위에서 잰 px입니다. */
export interface PhotoBox {
  top: number;
  bottom: number;
}

/**
 * @description 키보드에 가리지 않도록 사진을 위로 올릴 거리를 px로 돌려줍니다.
 *
 * @remarks
 * 키보드가 없으면 0입니다. 사진 아래변이 키보드 위 32에 오도록 올리되, 사진 위변이 화면 밖으로 나갈 만큼은 올리지 않습니다.
 * @param photo 올리기 전 사진의 자리
 * @param viewportHeight 화면 높이
 * @param keyboardHeight 키보드가 화면 아래를 가린 높이
 * @internal
 */
export function photoRaise(photo: PhotoBox, viewportHeight: number, keyboardHeight: number) {
  if (keyboardHeight <= 0) return 0;

  const keyboardTop = viewportHeight - keyboardHeight;
  const overlap = photo.bottom + KEYBOARD_GAP - keyboardTop;
  if (overlap <= 0) return 0;

  return Math.min(overlap, Math.max(0, photo.top));
}
