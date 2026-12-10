/** 사진을 보낼 수 있는 그룹 한 개 */
export interface ShareGroup {
  id: string;
  name: string;
  isFavorite: boolean;
  /** 오늘 사진을 올린 인원 */
  todayCount: number;
  /** 내가 지금까지 이 그룹에 공유한 횟수. 정렬에만 씁니다. */
  myShareCount: number;
}

/** 공유 화면의 두 묶음 */
export interface GroupSections {
  favorites: ShareGroup[];
  others: ShareGroup[];
}

function byShareOrder(a: ShareGroup, b: ShareGroup) {
  return b.myShareCount - a.myShareCount || b.todayCount - a.todayCount;
}

/**
 * @description 그룹을 즐겨찾기와 다른 그룹으로 나누고 묶음마다 정렬합니다.
 *
 * @remarks
 * 명세 D-2대로 내가 많이 공유한 그룹이 앞이고, 같으면 오늘 올린 인원이 많은 그룹이 앞입니다.
 * @internal
 */
export function splitGroups(groups: readonly ShareGroup[]): GroupSections {
  const sorted = [...groups].sort(byShareOrder);

  return {
    favorites: sorted.filter((group) => group.isFavorite),
    others: sorted.filter((group) => !group.isFavorite),
  };
}

/**
 * @description 공유 화면에 들어왔을 때 미리 골라 둘 맨 위 그룹의 id
 *
 * @remarks
 * 즐겨찾기의 첫 그룹이고, 즐겨찾기가 없으면 다른 그룹의 첫 그룹입니다. 그룹이 없으면 `null`입니다.
 * @internal
 */
export function topGroupId(sections: GroupSections) {
  return (sections.favorites[0] ?? sections.others[0])?.id ?? null;
}
