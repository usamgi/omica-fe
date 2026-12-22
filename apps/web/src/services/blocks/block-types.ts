export interface BlockedMemberResponse {
  memberId: string;
  nickname: string;
  /** 프로필 사진의 서명 URL. 사진이 없으면 `null`입니다. */
  profileImageUrl: string | null;
  blockedAt: string;
}
