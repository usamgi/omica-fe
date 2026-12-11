import { objectParticle } from '@/shared/lib/object-particle';

import type { AppNotification } from './notification-types';

/**
 * @description 알림 카드의 굵은 첫 줄 문구
 *
 * @remarks
 * 같은 사진의 반응은 "민지님 외 3명"으로 묶어 적습니다. 댓글은 내용을 그대로 넣고, 길면 화면이 두 줄에서 말줄임합니다.
 * @internal
 */
export function notificationMessage(notification: AppNotification) {
  const actor = `${notification.actorName}님`;

  switch (notification.kind) {
    case 'upload':
      return `${actor}이 '${notification.word}'${objectParticle(notification.word)} 올렸어요`;
    case 'reaction':
      return notification.othersCount > 0
        ? `${actor} 외 ${notification.othersCount}명이 내 사진에 반응했어요`
        : `${actor}이 내 사진에 반응했어요`;
    case 'comment':
      return `${actor}이 “${notification.comment}” 댓글을 남겼어요`;
    case 'join':
      return `${actor}이 '${notification.groupName}' 방에 들어왔어요`;
  }
}
