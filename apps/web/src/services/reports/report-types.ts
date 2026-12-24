export type ReportTargetType = 'PHOTO' | 'COMMENT' | 'CHAT_MESSAGE';

export interface ReportCreateRequest {
  targetType: ReportTargetType;
  /** 신고한 화면의 그룹. 내가 멤버여야 합니다. */
  roomId: string;
  /** `PHOTO`면 사진 id(UUID), `COMMENT`와 `CHAT_MESSAGE`면 댓글과 메시지 번호를 문자열로 보냅니다. */
  targetId: string;
}

export interface ReportResponse {
  /** 이미 신고한 대상이면 `true`이고 다시 저장하지 않습니다. */
  alreadyReported: boolean;
}
