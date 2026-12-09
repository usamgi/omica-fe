/**
 * @description 내 사진을 올린 직후 홈에 띄우는 알림 문구
 *
 * @remarks
 * 그룹이 하나면 "대학 동기방에 올렸어요", 여럿이면 "대학 동기방 외 3곳에 올렸어요"입니다. 첫 그룹 이름을 앞에 둡니다.
 * @internal
 */
export function sharedGroupsMessage(groupNames: readonly string[]) {
  const [first, ...rest] = groupNames;

  return rest.length === 0 ? `${first}에 올렸어요` : `${first} 외 ${rest.length}곳에 올렸어요`;
}
