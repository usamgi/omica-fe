const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

/** `2026-11-26`을 공유 카드의 `11. 26 (목)`으로 바꿉니다. */
export function formatShareDate(date: string) {
  const [, month, day] = date.split('-');
  const weekday = WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
  return `${month}. ${day} (${weekday})`;
}

/**
 * @description 공유 카드 사진 칸의 열 수
 *
 * @remarks 그룹은 최대 10명입니다. 카드 크기는 그대로라 4칸까지 2×2, 9칸까지 3열, 10칸은 4열로 줄여 한 장에 모두 담습니다.
 */
export function shareGridColumns(count: number) {
  if (count <= 4) return 2;
  if (count <= 9) return 3;
  return 4;
}
