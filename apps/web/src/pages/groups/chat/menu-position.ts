/** 메시지와 메뉴 사이, 메뉴와 화면 끝 사이(px) */
const MENU_GAP = 8;
/** 메뉴 칸 둘 48px, 칸 사이 16px, 안 여백 위아래 32px */
export const MENU_HEIGHT = 96;

/**
 * @description 꾹 누른 메시지의 메뉴를 띄울 자리를 정합니다.
 *
 * @remarks 메시지 아래에 두고, 자리가 모자라면 위로 펼칩니다. 긴 메시지라 위아래 모두 모자라면 메시지에 겹쳐 화면 아래 끝에 둡니다.
 */
export function placeMenu(anchor: { top: number; bottom: number }, screenHeight: number) {
  const below = anchor.bottom + MENU_GAP;
  const above = anchor.top - MENU_GAP - MENU_HEIGHT;
  const lowest = screenHeight - MENU_GAP - MENU_HEIGHT;

  if (below <= lowest) return { top: below, opensUp: false };
  if (above >= MENU_GAP) return { top: above, opensUp: true };
  return { top: lowest, opensUp: false };
}
