import type { AppNotification } from './notification-types';

/**
 * @description 알림을 누르면 갈 주소입니다.
 *
 * @remarks 사진이 붙은 알림은 그 사진의 그룹 사진 상세로, 새 멤버 알림은 그 그룹 상세로 갑니다. 서버에서 온 값이라 주소 조각마다 인코딩합니다.
 */
export function notificationPath(notification: AppNotification) {
  const groupPath = `/groups/${encodeURIComponent(notification.groupId)}`;
  if (notification.kind === 'join') return groupPath;

  const { photoDate, photoId } = notification;
  return `${groupPath}/photos/${encodeURIComponent(photoDate)}/${encodeURIComponent(photoId)}`;
}
