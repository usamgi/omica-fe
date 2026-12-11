import type { NotificationResponse } from '@/services/notifications/notification-types';

/** 볼 수 없는 알림을 누르면 띄우는 문구(NOT-01e) */
export const DELETED_PHOTO_MESSAGE = '삭제된 사진이에요';
export const MISSING_ROOM_MESSAGE = '없어진 방이에요';

/** 알림을 누르면 할 일. 그룹으로 가거나, 사진 상세로 가거나, 볼 수 없다고 알립니다. */
export type NotificationTarget =
  | { kind: 'room'; path: string }
  | { kind: 'photo'; roomId: string; photoId: string }
  | { kind: 'unavailable'; message: string };

const PHOTO_TYPES = new Set(['PHOTO_UPLOADED', 'REACTION', 'COMMENT']);

/**
 * @description 알림을 누르면 할 일을 고릅니다.
 *
 * @remarks
 * 친구 사진·반응·댓글 알림은 그 사진 상세로, 새 멤버와 그룹 이름 변경은 그 그룹으로 갑니다. 사진 삭제 알림은 볼 사진이 없어 알리기만 합니다.
 * 서버가 볼 수 없다고 준 알림(`isAvailable: false`)은 그룹이 없으면 없어진 방, 사진 알림이면 삭제된 사진으로 알립니다. 나간 방의 사진 알림은 서버가 구분해 주지 않아 삭제된 사진으로 알립니다.
 * @internal
 */
export function notificationTarget(notification: NotificationResponse): NotificationTarget {
  const { room, photoId, type } = notification;
  const isPhotoType = PHOTO_TYPES.has(type);

  if (!room) return { kind: 'unavailable', message: MISSING_ROOM_MESSAGE };
  if (type === 'PHOTO_DELETED') return { kind: 'unavailable', message: DELETED_PHOTO_MESSAGE };
  if (!notification.isAvailable) {
    return {
      kind: 'unavailable',
      message: isPhotoType ? DELETED_PHOTO_MESSAGE : MISSING_ROOM_MESSAGE,
    };
  }
  if (!isPhotoType) return { kind: 'room', path: `/groups/${encodeURIComponent(room.roomId)}` };
  if (!photoId) return { kind: 'unavailable', message: DELETED_PHOTO_MESSAGE };
  return { kind: 'photo', roomId: room.roomId, photoId };
}

/** 그룹 사진 상세 주소. 서버에서 온 값이라 주소 조각마다 인코딩합니다. */
export function groupPhotoPath(roomId: string, date: string, photoId: string) {
  return `/groups/${encodeURIComponent(roomId)}/photos/${encodeURIComponent(date)}/${encodeURIComponent(photoId)}`;
}
