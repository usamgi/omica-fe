interface NotificationBase {
  id: string;
  /** 알림을 일으킨 친구 */
  actorName: string;
  actorAvatarUrl: string;
  /** 알림이 생긴 방 이름 */
  groupName: string;
  /** 알림이 생긴 방. 누르면 이 방으로 갑니다. */
  groupId: string;
  /** 생긴 때. 시간대가 붙은 ISO 형식입니다. */
  createdAt: string;
  /** 알림 화면에 들어와 본 적이 있으면 `true`입니다. */
  isRead: boolean;
}

/** 사진이 붙은 알림. 누르면 그 사진의 그룹 사진 상세로 갑니다. */
interface PhotoNotificationBase extends NotificationBase {
  photoUrl: string;
  /** 사진을 올린 미션 날짜. `YYYY-MM-DD` */
  photoDate: string;
  photoId: string;
}

/** 친구가 오늘의 단어로 사진을 올렸어요 */
interface UploadNotification extends PhotoNotificationBase {
  kind: 'upload';
  word: string;
}

/** 친구들이 내 사진에 반응했어요. 같은 사진의 반응은 한 알림으로 묶입니다. */
interface ReactionNotification extends PhotoNotificationBase {
  kind: 'reaction';
  /** `actorName` 말고 반응한 사람 수. "민지님 외 3명"의 3입니다. */
  othersCount: number;
}

/** 친구가 사진에 댓글을 남겼어요 */
interface CommentNotification extends PhotoNotificationBase {
  kind: 'comment';
  comment: string;
}

/** 새 멤버가 방에 들어왔어요 */
interface JoinNotification extends NotificationBase {
  kind: 'join';
}

/** 알림 목록의 알림 한 개. 이름이 브라우저의 `Notification`과 겹치지 않게 `AppNotification`입니다. */
export type AppNotification =
  UploadNotification | ReactionNotification | CommentNotification | JoinNotification;
