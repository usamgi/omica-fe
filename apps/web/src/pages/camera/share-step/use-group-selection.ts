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
 * 처음 고르기 전까지는 그때의 `initialIds`를 골라 둔 것으로 봅니다. 고른 뒤에는 `allIds`에 없는 id를 빼고 돌려주므로, 목록을 다시 읽어 사라진 그룹은 선택에서도 빠집니다. 전체 선택은 모두 골랐으면 모두 풀고, 아니면 `allIds`를 모두 고릅니다.
 * @param allIds 고를 수 있는 모든 그룹 id
 * @param initialIds 처음에 골라 둘 그룹 id
 * @returns 고른 id `selectedIds`, 하나를 바꾸는 `toggle`, 전체를 바꾸는 `toggleAll`
 * @internal
 */
export function useGroupSelection(allIds: readonly string[], initialIds: readonly string[]) {
  const [pickedIds, setPickedIds] = useState<ReadonlySet<string> | null>(null);
  const selectedIds = pickedIds
    ? new Set([...pickedIds].filter((id) => allIds.includes(id)))
    : new Set(initialIds);

  function toggle(groupId: string) {
    setPickedIds(toggled(selectedIds, groupId));
  }

  function toggleAll() {
    setPickedIds(selectedIds.size === allIds.length ? new Set() : new Set(allIds));
  }

  return { selectedIds, toggle, toggleAll };
}
