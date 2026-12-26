/** 사진을 보낼 수 있는 그룹 한 개 */
export interface ShareGroup {
  id: string;
  name: string;
  emoji: string;
  isFavorite: boolean;
  /** 오늘 이미 사진을 보냈는지. 서버가 그룹마다 하루 한 장만 받아, 그 그룹에서 사진을 지우기 전에는 고를 수 없습니다. */
  isSent: boolean;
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
 * @description 보낼 수 있는 그룹의 id. 화면에 보이는 순서입니다.
 *
 * @remarks
 * 첫 번째가 공유 화면에 들어왔을 때 미리 골라 둘 그룹입니다.
 * @internal
 */
export function sendableIds({ favorites, others }: GroupSections) {
  return [...favorites, ...others].filter(({ isSent }) => !isSent).map(({ id }) => id);
}
