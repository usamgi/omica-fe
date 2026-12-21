/** 사진을 보낼 수 있는 그룹 한 개 */
export interface ShareGroup {
  id: string;
  name: string;
  isFavorite: boolean;
  /** 오늘 사진을 올린 인원 */
  todayCount: number;
}

/** 공유 화면의 두 묶음 */
export interface GroupSections {
  favorites: ShareGroup[];
  others: ShareGroup[];
}

/**
 * @description 그룹을 즐겨찾기와 다른 그룹으로 나눕니다.
 *
 * @remarks
 * 받은 순서를 그대로 둡니다. 명세 D-2의 순서는 서버가 정렬해서 줍니다.
 * @internal
 */
export function splitGroups(groups: readonly ShareGroup[]): GroupSections {
  return {
    favorites: groups.filter((group) => group.isFavorite),
    others: groups.filter((group) => !group.isFavorite),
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
