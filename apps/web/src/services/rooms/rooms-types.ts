export interface RoomSummaryResponse {
  roomId: string;
  name: string;
  isFavorite: boolean;
  todayUploadedCount: number;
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
  /** 이 그룹에서 쓰는 내 닉네임 */
  myNickname: string;
}
