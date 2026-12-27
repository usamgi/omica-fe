import type { PushData } from '@mission/shared';

/** 알림을 누르면 열 곳. 주소로 바로 가거나, 날짜를 알아야 하는 사진 상세로 갑니다. */
export type PushTarget =
  { kind: 'path'; path: string } | { kind: 'photo'; roomId: string; photoId: string };

const HOME: PushTarget = { kind: 'path', path: '/home' };

function groupPath(roomId: string) {
  return `/groups/${encodeURIComponent(roomId)}`;
}

/**
 * @description 누른 푸시의 `data`로 열 곳을 고릅니다.
 *
 * @remarks
 * 사진 업로드와 스티커는 그 사진 상세로, 한마디와 채팅은 그 그룹 채팅으로, 새 멤버와 그룹 이름 변경은 그 그룹으로 갑니다.
 * 한마디는 채팅방에 모이므로 사진 상세보다 채팅으로 바로 보냅니다.
 * 오늘의 단어, 마감 리마인드, 커뮤니티와 모르는 종류, 열 그룹이나 사진을 알 수 없는 푸시는 홈으로 갑니다.
 * @internal
 */
export function pushTarget(data: PushData): PushTarget {
  const { type, roomId, photoId } = data;
  if (!roomId) return HOME;

  switch (type) {
    case 'PHOTO_UPLOADED':
    case 'REACTION':
      return photoId ? { kind: 'photo', roomId, photoId } : HOME;
    case 'COMMENT':
    case 'CHAT':
      return { kind: 'path', path: `${groupPath(roomId)}/chat` };
    case 'ROOM_JOINED':
    case 'ROOM_RENAMED':
      return { kind: 'path', path: groupPath(roomId) };
    default:
      return HOME;
  }
}
