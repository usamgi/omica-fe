/** 그룹 리스트 카드의 멤버 한 칸 */
export interface RoomMemberSlotResponse {
  memberId: string;
  nickname: string;
  profileImageUrl: string | null;
  uploadedToday: boolean;
  uploadedAt: string | null;
  /** 오늘 올린 사진. 안 올렸으면 `null` */
  thumbnailUrl: string | null;
  /** 이 사진을 내가 볼 수 있는지. 내가 오늘 안 올렸으면 `false`라 흐리게 가립니다. */
  isOpen: boolean;
}

/** 내 그룹 목록의 그룹 한 개. 서버가 즐겨찾기, 많이 공유한 순으로 정렬해 줍니다. */
export interface RoomSummaryResponse {
  roomId: string;
  name: string;
  emoji: string;
  memberCount: number;
  maxMembers: number;
  /** 내가 오늘 올렸는지 */
  uploadedToday: boolean;
  /** 친구 사진이 열렸는지. 내가 오늘 올렸으면 열립니다. */
  isOpen: boolean;
  todayUploadedCount: number;
  newReactionCount: number;
  members: RoomMemberSlotResponse[];
  isFavorite: boolean;
  shareCount: number;
  joinedAt: string;
  createdAt: string;
}

/** 그룹을 만드는 요청. 그룹 만들기의 세 화면에서 정한 이름, 대표 이모지, 이 그룹에서 쓸 내 닉네임입니다. */
export interface RoomCreateRequest {
  name: string;
  emoji: string;
  nickname: string;
}

/** 만든 그룹. 초대 화면이 초대 코드와 링크, 개설일을 보여 줍니다. */
export interface RoomCreateResponse {
  roomId: string;
  name: string;
  emoji: string;
  myNickname: string;
  memberCount: number;
  maxMembers: number;
  inviteCode: string;
  inviteUrl: string;
  createdAt: string;
}

export interface RoomDetailResponse {
  roomId: string;
  name: string;
  emoji: string;
  /** 이 그룹에서 쓰는 내 닉네임 */
  myNickname: string;
  memberCount: number;
  maxMembers: number;
  isFavorite: boolean;
  joinedAt: string;
  createdAt: string;
}

/** 그룹 상세의 날짜 탭 하나. 내가 들어온 날부터 오고, 오늘이 맨 앞입니다. */
export interface RoomMissionResponse {
  dailyMissionId: number;
  /** `YYYY-MM-DD` */
  missionDate: string;
  word: string;
  participantCount: number;
  isToday: boolean;
  uploadedByMe: boolean;
}

/** 그룹 멤버. 오늘 찍은 순, 그다음 안 찍은 사람 순으로 옵니다. */
export interface RoomMemberResponse {
  memberId: string;
  nickname: string;
  profileImageUrl: string | null;
  uploadedToday: boolean;
  uploadedAt: string | null;
  joinedAt: string;
  isMe: boolean;
}

/** 그룹 이름이나 대표 이모지를 바꾸는 요청. 바꿀 것만 보냅니다. */
export interface RoomUpdateRequest {
  name?: string;
  emoji?: string;
}

/** 바꾼 그룹 이름과 대표 이모지 */
export interface RoomUpdateResponse {
  roomId: string;
  name: string;
  emoji: string;
}

/** 이 그룹에서 쓸 내 닉네임을 바꾸는 요청 */
export interface RoomNicknameUpdateRequest {
  nickname: string;
}

/** 그룹의 지금 초대 코드. 친구 초대 시트가 링크를 만듭니다. */
export interface RoomInviteResponse {
  inviteCode: string;
  inviteUrl: string;
}
