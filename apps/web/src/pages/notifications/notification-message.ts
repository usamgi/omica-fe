import type { NotificationResponse } from '@/services/notifications/notification-types';

const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const FINAL_CONSONANT_COUNT = 28;
/** 받침 ㄹ의 순번. ㄹ 받침 뒤에는 "으로"가 아니라 "로"를 씁니다. */
const RIEUL_FINAL = 8;

/** 이름 뒤에 붙일 방향 조사. 받침이 없거나 ㄹ이면 "로", 있으면 "으로", 한글이 아니면 "(으)로"입니다. */
function directionParticle(word: string) {
  const code = word.charCodeAt(word.length - 1);
  if (code < HANGUL_START || code > HANGUL_END) return '(으)로';

  const final = (code - HANGUL_START) % FINAL_CONSONANT_COUNT;
  return final === 0 || final === RIEUL_FINAL ? '로' : '으로';
}

/**
 * @description 알림 카드의 굵은 첫 줄 문구. 모르는 종류면 `null`이라 목록에서 뺍니다.
 *
 * @remarks
 * 같은 사진의 반응은 "민지님 외 3명"으로 묶어 적습니다. 알림 응답에 업로드한 단어와 댓글 내용이 없어서 업로드와 댓글은 단어와 내용 없이 적습니다.
 * 탈퇴 등으로 알림을 일으킨 사람을 모르면 "친구"라고 적습니다.
 * @internal
 */
export function notificationMessage(notification: NotificationResponse) {
  const actor = `${notification.actor?.nickname ?? '친구'}님`;

  switch (notification.type) {
    case 'PHOTO_UPLOADED':
      return `${actor}이 오늘의 사진을 올렸어요`;
    case 'REACTION':
      return notification.actorCount > 1
        ? `${actor} 외 ${notification.actorCount - 1}명이 내 사진에 반응했어요`
        : `${actor}이 내 사진에 반응했어요`;
    case 'COMMENT':
      return `${actor}이 댓글을 남겼어요`;
    case 'ROOM_JOINED':
      return notification.room
        ? `${actor}이 '${notification.room.name}' 방에 들어왔어요`
        : `${actor}이 방에 들어왔어요`;
    case 'ROOM_RENAMED': {
      const name = notification.targetId ?? '';
      return `${actor}이 그룹 이름을 '${name}'${directionParticle(name)} 바꿨어요`;
    }
    case 'PHOTO_DELETED':
      return `${actor}이 사진을 지웠어요`;
    default:
      return null;
  }
}
