import type { BoardPhoto, HomeBoard } from './home-types';

/**
 * @description 누른 사진의 상세 주소를 돌려줍니다.
 *
 * @remarks
 * 사진의 그룹(`groupId`)이나 보드의 미션 날짜가 없으면(가짜 데이터) `null`입니다.
 * @internal
 */
export function photoDetailPath(board: Pick<HomeBoard, 'missionDate'>, photo: BoardPhoto) {
  if (!photo.groupId || !board.missionDate) return null;

  return `/groups/${encodeURIComponent(photo.groupId)}/photos/${board.missionDate}/${encodeURIComponent(photo.id)}`;
}

/**
 * @description 어느 그룹으로 볼지 정한 사진. 누르면 그룹을 고르지 않고 이 그룹의 상세로 갑니다.
 * @internal
 */
export function inGroup(photo: BoardPhoto, groupId: string): BoardPhoto {
  return { ...photo, groupId, groupCount: undefined };
}
