import { useState } from 'react';

/**
 * @description 공유할 그룹 선택 상태
 *
 * @remarks
 * 처음에는 `initialIds`만 골라 둡니다. 전체 선택은 모두 골랐으면 모두 풀고, 아니면 `allIds`를 모두 고릅니다.
 * @param allIds 고를 수 있는 모든 그룹 id
 * @param initialIds 처음에 골라 둘 그룹 id
 * @returns 고른 id `selectedIds`, 하나를 바꾸는 `toggle`, 전체를 바꾸는 `toggleAll`
 * @internal
 */
export function useGroupSelection(allIds: readonly string[], initialIds: readonly string[]) {
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set(initialIds));

  function toggle(groupId: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);

      return next;
    });
  }

  function toggleAll() {
    setSelectedIds((current) => (current.size === allIds.length ? new Set() : new Set(allIds)));
  }

  return { selectedIds, toggle, toggleAll };
}
