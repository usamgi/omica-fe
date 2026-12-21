import type { MemberSummaryResponse } from '@/services/photos/photo-types';

export interface UnreadCountResponse {
  hasUnread: boolean;
}

/**
 * 알림 탭에 남는 알림 종류. 오늘의 단어와 마감 리마인드는 푸시로만 와서 목록에 없습니다.
 * 앞으로 서버가 종류를 더해도 화면이 깨지지 않게 문자열도 받습니다.
 */
export type NotificationType =
  'PHOTO_UPLOADED' | 'REACTION' | 'COMMENT' | 'ROOM_JOINED' | 'ROOM_RENAMED' | 'PHOTO_DELETED';

/** 알림이 생긴 그룹. 그룹이 지워졌으면 알림의 `room`이 `null`입니다. */
export interface NotificationRoom {
  roomId: string;
  name: string;
  emoji: string;
}

/**
 * 알림 한 줄. 문구는 화면이 `type`, `actor`, `actorCount`, `room`, `targetId`로 만듭니다.
 *
 * @remarks `targetId`는 반응이면 마지막 이모지, 그룹 이름 변경이면 새 이름, 댓글이면 댓글 id, 사진 삭제면 사진 id입니다.
 */
export interface NotificationResponse {
  notificationId: number;
  type: NotificationType | (string & {});
  actor: MemberSummaryResponse | null;
  /** 같은 사진에 반응한 서로 다른 사람 수. 2 이상이면 "OO님 외 n명"입니다. */
  actorCount: number;
  room: NotificationRoom | null;
  photoId: string | null;
  roomPhotoId: number | null;
  thumbnailUrl: string | null;
  /** 그날 내가 그 그룹에 올렸거나 내 사진이면 `true`. 아니면 썸네일을 가립니다. */
  isPhotoOpen: boolean;
  targetId: string | null;
  isRead: boolean;
  /** 사진이나 그룹이 없어졌거나 그룹을 나갔으면 `false`입니다. */
  isAvailable: boolean;
  /** 시간대가 붙은 ISO 형식 */
  createdAt: string;
}

export interface NotificationPageResponse {
  content: NotificationResponse[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ReadAllResponse {
  updatedCount: number;
}
