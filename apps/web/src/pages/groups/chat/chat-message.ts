export type ChatMessageKind =
  | 'text'
  | 'photo'
  | 'reply'
  | 'reaction'
  /** 지워진 메시지나 사진이라 안내 문구만 보이는 줄 */
  | 'notice';

/** `today`는 오늘 사진을 올리면 열립니다. `past`는 안 올린 지난 날짜, `beforeJoined`는 그룹에 들어오기 전 사진이라 끝까지 잠깁니다. */
export type ChatLock = 'today' | 'past' | 'beforeJoined';

/** 지워진 사진 자리에 보이는 글 */
export const DELETED_PHOTO_TEXT = '삭제된 사진이에요';

export interface ChatPhoto {
  id: string;
  date: string;
  ownerName: string;
  /** 볼 수 없는 사진이면 `null` */
  url: string | null;
}

export interface ChatMessage {
  id: number;
  kind: ChatMessageKind;
  isMine: boolean;
  /** 그룹을 나간 사람이면 `null` */
  senderId: string | null;
  senderName: string;
  avatarUrl: string | null;
  /** 말풍선 글, 이모지 줄이면 이모지. 없으면 `null` */
  text: string | null;
  /** 같은 사람이 같은 분에 이어 보냈으면 마지막 메시지에만 있고, 나머지는 `null` */
  timeText: string | null;
  photo: ChatPhoto | null;
  lock: ChatLock | null;
  /** 같은 사람이 이어 보낸 글이라 프로필과 이름을 그리지 않습니다. */
  isContinued: boolean;
  /** 이 메시지 위에 "여기까지 읽었어요" 선을 긋습니다. */
  isFirstUnread: boolean;
}

export interface ChatDay {
  date: string;
  /** 예: `12월 17일 수요일 · 하늘` */
  title: string;
  messages: ChatMessage[];
}

export interface ChatRoom {
  name: string;
  memberCount: number;
  days: ChatDay[];
  /** 오늘 사진을 안 올려 잠금 배너를 보입니다. */
  isTodayLocked: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
  /** 들어왔을 때 이미 읽은 마지막 메시지 */
  lastReadId: number;
  /** 아직 읽어 오지 않은 아래쪽 대화에 안 읽은 메시지가 있습니다. */
  hasUnreadNext: boolean;
  /** 사진 상세에서 "이 사진의 대화 보기"로 왔을 때 처음 보일 메시지 */
  photoStartId: number | undefined;
}
