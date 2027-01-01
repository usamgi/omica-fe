import type { MemberSummaryResponse } from '@/services/photos/photo-types';

/**
 * `PHOTO`는 그룹에 사진을 올리면, `REACTION`은 사진에 이모지를 붙이면 서버가 만듭니다.
 * `REACTION`은 같은 사람이 같은 사진에 이어서 붙인 이모지를 한 줄로 묶은 것입니다.
 */
export type ChatMessageType = 'TEXT' | 'PHOTO' | 'REPLY' | 'REACTION';

export interface ChatPhotoResponse {
  photoId: string;
  roomPhotoId: number;
  ownerId: string;
  /** 사진 주인이 그룹을 나갔으면 `null`입니다. */
  ownerName: string | null;
  /** 잠겨도 흐리게 그리라고 옵니다. 내가 그룹에 들어오기 전 날짜의 사진이면 `null`입니다. */
  thumbnailUrl: string | null;
  missionDate: string;
}

export interface ChatMessageResponse {
  messageId: number;
  type: ChatMessageType;
  /** 그룹을 나간 사람이면 `null`입니다. */
  sender: MemberSummaryResponse | null;
  mine: boolean;
  /** `PHOTO`는 한마디, `REACTION`은 마지막 이모지입니다. 잠겼거나 지워졌으면 `null`입니다. */
  content: string | null;
  /** 사진이 걸리지 않았거나 메시지나 사진이 지워졌으면 `null`입니다. */
  photo: ChatPhotoResponse | null;
  photoDeleted: boolean;
  /** 남의 사진에 걸린 항목인데 그 사진 날짜에 내가 이 그룹에 안 올렸으면 `true`입니다. */
  locked: boolean;
  /** 보낸 사람이 모두에게서 지웠으면 `true`입니다. */
  deleted: boolean;
  createdAt: string;
}

export interface ChatDayResponse {
  date: string;
  /** 그날 미션이 없으면 `null`입니다. */
  keyword: string | null;
}

export interface ChatPageResponse {
  roomName: string;
  memberCount: number;
  /** 오래된 순 */
  messages: ChatMessageResponse[];
  /** `messages`에 나온 날짜만 옵니다. */
  days: ChatDayResponse[];
  /** 한 번도 읽지 않았으면 `null`입니다. */
  lastReadMessageId: number | null;
  unreadCount: number;
  /** 오늘 이 그룹에 사진을 안 올렸으면 `true`입니다. */
  todayLocked: boolean;
  hasPrevious: boolean;
  hasNext: boolean;
}

/** 채팅 화면을 떠날 때 보던 대화와 스크롤 자리, 끝까지 본 가장 최근 메시지 */
export interface ChatLeftView {
  page: ChatPageResponse;
  scrollTop: number;
  seenId: number;
}

/** 셋 중 하나만 보냅니다. 비우면 안 읽은 첫 메시지 근처부터, 다 읽었으면 최근 것부터 옵니다. */
export interface ChatCursor {
  beforeId?: number;
  afterId?: number;
  /** 그룹에 걸린 사진 번호. 그 사진에 걸린 첫 항목 근처부터 옵니다. */
  roomPhotoId?: number;
}

export interface ChatUnreadCountResponse {
  unreadCount: number;
}
