import { useState } from 'react';

function toggled(current: ReadonlySet<string>, groupId: string) {
  const next = new Set(current);
  if (next.has(groupId)) next.delete(groupId);
  else next.add(groupId);

  return next;
}

/**
 * @description 공유할 그룹 선택 상태
 *
 * @remarks
 * 처음 받은 `initialIds`를 한 번만 골라 두고, 고른 것 중 `allIds`에 없는 id는 빼고 돌려줍니다. 골라 둔 그룹이 빠져도 다른 그룹으로 넘기지 않습니다. 넘기면 사용자가 고르지 않은 그룹에 사진이 갑니다.
 * @param allIds 고를 수 있는 모든 그룹 id
 * @param initialIds 처음에 골라 둘 그룹 id. 목록이 늦게 오면 비어 있다가 채워져도 됩니다.
 * @returns 고른 id `selectedIds`, 하나를 바꾸는 `toggle`, 전체를 바꾸는 `toggleAll`
 * @internal
 */
export function useGroupSelection(allIds: readonly string[], initialIds: readonly string[]) {
  const [pickedIds, setPickedIds] = useState<ReadonlySet<string> | null>(null);
  if (pickedIds === null && initialIds.length > 0) setPickedIds(new Set(initialIds));

  const selectedIds = new Set([...(pickedIds ?? initialIds)].filter((id) => allIds.includes(id)));

  function toggle(groupId: string) {
    setPickedIds(toggled(selectedIds, groupId));
  }

  function toggleAll() {
    setPickedIds(selectedIds.size === allIds.length ? new Set() : new Set(allIds));
  }

  return { selectedIds, toggle, toggleAll };
}
