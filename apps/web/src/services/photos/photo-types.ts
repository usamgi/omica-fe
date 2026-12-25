export interface UploadUrlRequest {
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
  thumbnailSizeBytes: number;
}

export interface UploadTarget {
  uploadUrl: string;
  objectKey: string;
}

export interface UploadUrlResponse {
  original: UploadTarget;
  thumbnail: UploadTarget;
}

export interface PhotoCreateRequest {
  dailyMissionId: number;
  originalObjectKey: string;
  thumbnailObjectKey: string;
  roomIds: string[];
  /** 비어 있으면 서버가 `null`로 둡니다. */
  caption: string;
}

export interface PhotoCreateResponse {
  photoId: string;
}

export interface MemberSummaryResponse {
  memberId: string;
  nickname: string;
  profileImageUrl: string | null;
}

/** 그룹의 그날 사진 한 장. 내가 그날 이 그룹에 안 올렸으면 `isOpen`이 `false`이고 원본과 캡션이 `null`입니다. */
export interface RoomPhotoResponse {
  photoId: string;
  author: MemberSummaryResponse;
  caption: string | null;
  thumbnailUrl: string;
  originalUrl: string | null;
  isOpen: boolean;
  isMine: boolean;
  commentCount: number;
  uploadedAt: string;
}

/** 날짜를 주면 그날 사진이 한 쪽에 모두 옵니다. 올린 시각 최신순입니다. */
export interface RoomPhotoPageResponse {
  content: RoomPhotoResponse[];
}

export interface ReactionResponse {
  reactionId: number;
  emoji: string;
  /** 이모티콘 가운데의 가로 위치. 사진 폭에 대한 0~1 비율 */
  posX: number;
  /** 이모티콘 가운데의 세로 위치. 사진 높이에 대한 0~1 비율 */
  posY: number;
  member: MemberSummaryResponse;
  createdAt: string;
  isMine: boolean;
}

/** 이모티콘 붙이기 요청. 자리는 사진에 대한 0~1 비율이고, 한 사람이 한 사진에 5개까지 붙입니다. */
export interface ReactionCreateRequest {
  emoji: string;
  posX: number;
  posY: number;
}

/** 이모티콘 옮기기 요청. 자리는 사진에 대한 0~1 비율입니다. */
export interface ReactionMoveRequest {
  posX: number;
  posY: number;
}

/** 그룹 기준 사진 상세. 잠긴 사진은 `reactions`가 비어 있습니다. */
export interface PhotoDetailResponse {
  photoId: string;
  /** 올린 시각. 알림에서 사진 상세로 갈 때 이 날짜로 주소를 만듭니다. */
  uploadedAt: string;
  isOpen: boolean;
  reactions: ReactionResponse[];
}

export interface CommentResponse {
  commentId: number;
  member: MemberSummaryResponse;
  content: string;
  createdAt: string;
  isMine: boolean;
}

/** 오래된 순 댓글. 처음에는 최신 쪽 한 쪽이 오고, 그보다 오래된 댓글 수가 `previousCount`입니다. */
export interface CommentListResponse {
  comments: CommentResponse[];
  /** 이 쪽보다 오래된 댓글 수 */
  previousCount: number;
  hasPrevious: boolean;
}

/** 사진이 올라간 그룹 중 내가 멤버인 그룹 하나 */
export interface PhotoRoomResponse {
  roomId: string;
  roomPhotoId: number;
  name: string;
  emoji: string;
  /** 내가 그날 이 그룹에 올리지 않았으면 `false`입니다. 잠겨 있어도 아래 두 수는 옵니다. */
  isOpen: boolean;
  /** 이 그룹에서 달린 것만 셉니다. 차단한 사람의 것은 빠집니다. */
  reactionCount: number;
  commentCount: number;
}

/** 내가 올린 사진 한 장. `GET /api/v1/photos`의 항목입니다. */
export interface MyPhotoResponse {
  photoId: string;
  missionDate: string;
  /** 그날의 단어 */
  missionWord: string;
  caption: string | null;
  thumbnailUrl: string;
  originalUrl: string;
  /** 올린 시각. ISO 8601 */
  createdAt: string;
}

/** 날짜를 주면 그날 올린 내 사진이 올린 순서대로 옵니다. */
export interface MyPhotoPageResponse {
  content: MyPhotoResponse[];
}
