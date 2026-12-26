/** 키보드가 올라왔을 때 사진 아래변과 키보드 사이 간격입니다. 명세 C-2의 값입니다. */
export const KEYBOARD_GAP = 32;

/**
 * @description 키보드에 가리지 않도록 사진을 위로 올릴 거리를 px로 돌려줍니다.
 *
 * @remarks
 * 사진 아래변이 키보드 위 32에 오도록 올립니다. 키보드가 높으면 사진 위변이 화면 밖으로 나갑니다. 덜 올리면 사진 아래쪽의 한마디 입력이 키보드에 가립니다.
 * @param photoBottom 올리기 전 사진 아래변. 화면 위에서 잰 px입니다.
 * @param viewportHeight 화면 높이
 * @param keyboardHeight 키보드가 화면 아래를 가린 높이
 * @internal
 */
export function photoRaise(photoBottom: number, viewportHeight: number, keyboardHeight: number) {
  if (keyboardHeight <= 0) return 0;

  const keyboardTop = viewportHeight - keyboardHeight;

  return Math.max(0, photoBottom + KEYBOARD_GAP - keyboardTop);
}
