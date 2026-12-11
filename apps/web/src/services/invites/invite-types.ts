/** 초대 링크로 미리 보는 그룹의 멤버 */
export interface InviteMember {
  nickname: string;
  profileImageUrl: string | null;
}

/** 초대 코드로 읽은 그룹. 참여하기 전에 보여 줍니다. */
export interface InviteDetail {
  isValid: boolean;
  roomId: string;
  roomName: string;
  emoji: string;
  roomCreatedAt: string;
  memberCount: number;
  maxMembers: number;
  isFull: boolean;
  members: InviteMember[];
  isJoined: boolean;
}

/** 초대받은 그룹에 들어가는 요청. 그 그룹에서 쓸 닉네임입니다. */
export interface InviteJoinRequest {
  nickname: string;
}

/** 참여한 그룹 */
export interface InviteJoinResponse {
  roomId: string;
  roomName: string;
  emoji: string;
  myNickname: string;
  memberCount: number;
  joinedAt: string;
}
